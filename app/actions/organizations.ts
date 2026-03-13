'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { generateCoupleId } from '@/lib/generateCoupleId';

import { slugify } from '@/lib/utils';
import { wrapUserKey, unwrapUserKey, generateRandomKey } from '@/lib/server-utils';

export interface OrgRegisterData {
    orgName: string;
    adminName: string;
    adminEmail: string;
    deadline?: string;
    accessType?: 'immediate' | 'scheduled' | 'hidden';
    revealDate?: string;
}

export interface RegisterStaffResult {
    success: boolean;
    staffId?: string;
    staffSlug?: string;
    encryptionKey?: string;
    accessType?: 'immediate' | 'scheduled' | 'hidden';
    revealDate?: string;
    error?: string;
}

export interface OrgRegisterResult {
    success: boolean;
    orgId?: string;
    orgSlug?: string;
    encryptionKey?: string;
    error?: string;
}

/**
 * Registers a new organization.
 */
export async function registerOrganization(data: OrgRegisterData): Promise<OrgRegisterResult> {
    if (!data.orgName || !data.adminName || !data.adminEmail) {
        return { success: false, error: 'All fields are required' };
    }

    const slug = slugify(data.orgName);
    const rawKey = generateRandomKey();
    const wrappedKey = wrapUserKey(rawKey);

    try {
        const id = crypto.randomUUID();
        const { data: org, error } = await supabaseAdmin
            .from('organizations')
            .insert({
                id,
                name: data.orgName.trim(),
                slug: slug,
                admin_name: data.adminName.trim(),
                admin_email: data.adminEmail.toLowerCase().trim(),
                deadline: data.deadline || null,
                access_type: data.accessType || 'immediate',
                reveal_date: data.revealDate || null,
                key_blob: wrappedKey
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating organization:', error);
            if (error.code === '23505') return { success: false, error: 'An organization with this name already exists.' };
            return { success: false, error: 'Failed to create organization. Please try again.' };
        }

        // Send admin welcome email
        try {
            const { emailService } = await import('@/lib/email');
            await emailService.sendAdminWelcomeEmail({
                to: data.adminEmail.toLowerCase().trim(),
                adminName: data.adminName,
                orgName: data.orgName,
                decryptedKey: rawKey,
                orgSlug: org.slug
            });
        } catch (emailErr) {
            console.error('Failed to send admin welcome email:', emailErr);
        }

        return {
            success: true,
            orgId: org.id,
            orgSlug: org.slug,
            encryptionKey: rawKey
        };
    } catch (error) {
        console.error('Unexpected error:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Registers a new staff member for an organization.
 */
export async function registerStaff(orgId: string, name: string, email: string): Promise<RegisterStaffResult> {
    const personSlug = slugify(name);
    const rawKey = generateRandomKey();
    const wrappedKey = wrapUserKey(rawKey);

    try {
        // Fetch org details for the email and access control
        const { data: org, error: orgError } = await supabaseAdmin
            .from('organizations')
            .select('name, slug, access_type, reveal_date')
            .eq('id', orgId)
            .single();

        if (orgError || !org) {
            return { success: false, error: 'Organization not found.' };
        }

        const id = crypto.randomUUID();
        const { data: staff, error } = await supabaseAdmin
            .from('organization_staff')
            .insert({
                id,
                org_id: orgId,
                name: name.trim(),
                slug: personSlug,
                email: email.toLowerCase().trim(),
                key_blob: wrappedKey
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating staff:', error);
            if (error.code === '23505') return { success: false, error: 'This person is already registered in this organization.' };
            return { success: false, error: 'Failed to add staff member.' };
        }

        const isImmediate = org.access_type === 'immediate';

        // Send appropriate email
        try {
            const { emailService } = await import('@/lib/email');
            if (isImmediate) {
                await emailService.sendStaffWelcomeEmail({
                    to: email.toLowerCase().trim(),
                    staffName: name.trim(),
                    orgName: org.name,
                    decryptedKey: rawKey,
                    orgSlug: org.slug,
                    staffSlug: personSlug
                });
            } else {
                await emailService.sendStaffJoinNotificationEmail({
                    to: email.toLowerCase().trim(),
                    staffName: name.trim(),
                    orgName: org.name,
                    orgSlug: org.slug,
                    staffSlug: personSlug,
                    revealDate: org.reveal_date
                });
            }
        } catch (emailErr) {
            console.error('Failed to send staff email:', emailErr);
        }

        return {
            success: true,
            staffId: staff.id,
            staffSlug: staff.slug,
            encryptionKey: isImmediate ? rawKey : undefined,
            accessType: org.access_type,
            revealDate: org.reveal_date
        };
    } catch (error) {
        console.error('Unexpected error:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Login for staff members.
 */
export async function loginStaff(email: string, key?: string) {
    try {
        const { data, error } = await supabaseAdmin
            .from('organization_staff')
            .select('*, organizations(slug)')
            .eq('email', email.toLowerCase().trim())
            .single();

        if (error || !data) return { success: false, error: 'Staff member not found.' };

        let encryptionKey: string | undefined;
        if (data.key_blob) {
            const unwrapped = unwrapUserKey(data.key_blob);
            if (unwrapped) encryptionKey = unwrapped;
        }

        return { 
            success: true, 
            id: data.id,
            orgSlug: (data as any).organizations.slug,
            staffSlug: data.slug,
            encryptionKey
        };
    } catch (err) {
        return { success: false, error: 'Login failed.' };
    }
}
/**
 * Fetches organization details by ID.
 */
export async function getOrganization(orgId: string) {
    try {
        const { data, error } = await supabaseAdmin
            .from('organizations')
            .select('*')
            .eq('id', orgId)
            .single();

        if (error) return null;
        return data;
    } catch (err) {
        return null;
    }
}
