'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { z } from 'zod';
import { allowSignInRequest } from '@/lib/rate-limit';
import { SIGN_IN_TTL, signToken } from '@/lib/session';
import { slugify } from '@/lib/utils';
import { wrapUserKey, generateRandomKey } from '@/lib/server-utils';

const Email = z.string().trim().toLowerCase().max(254).pipe(z.email('Please enter a valid email'));
const Name = z.string().trim().min(1, 'Name is required').max(100, 'Names must be under 100 characters');
const OrgSchema = z.object({ orgName: Name, adminName: Name, adminEmail: Email });
const StaffSchema = z.object({ name: Name, email: Email });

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
    accessType?: 'immediate' | 'scheduled' | 'hidden';
    revealDate?: string;
    error?: string;
}

export interface OrgRegisterResult {
    success: boolean;
    error?: string;
}

/**
 * Registers a new organization.
 */
export async function registerOrganization(data: OrgRegisterData): Promise<OrgRegisterResult> {
    const parsed = OrgSchema.safeParse(data);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
    const { orgName, adminName, adminEmail } = parsed.data;

    const slug = slugify(orgName);
    if (!slug) return { success: false, error: 'Organization name needs at least one letter or number.' };
    if (!await allowSignInRequest(adminEmail)) {
        return { success: false, error: 'Too many attempts. Please wait a few minutes and try again.' };
    }

    const wrappedKey = wrapUserKey(generateRandomKey());

    try {
        const id = crypto.randomUUID();
        const { data: org, error } = await supabaseAdmin
            .from('organizations')
            .insert({
                id,
                name: orgName,
                slug: slug,
                admin_name: adminName,
                admin_email: adminEmail,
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
                to: adminEmail,
                adminName,
                orgName,
                orgId: org.id,
                token: signToken('signin', { email: adminEmail, area: 'organizations', next: `/manage/${org.slug}` }, SIGN_IN_TTL)
            });
        } catch (emailErr) {
            console.error('Failed to send admin welcome email:', emailErr);
        }

        return { success: true };
    } catch (error) {
        console.error('Unexpected error:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Registers a new staff member for an organization.
 */
export async function registerStaff(orgId: string, name: string, email: string): Promise<RegisterStaffResult> {
    const parsed = StaffSchema.safeParse({ name, email });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
    const personSlug = slugify(name);
    const wrappedKey = wrapUserKey(generateRandomKey());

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
            accessType: org.access_type,
            revealDate: org.reveal_date
        };
    } catch (error) {
        console.error('Unexpected error:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Fetches organization details by ID.
 */
export async function getOrganization(orgId: string) {
    try {
        const { data, error } = await supabaseAdmin
            .from('organizations')
            .select('id, name, slug')
            .eq('id', orgId)
            .single();

        if (error) return null;
        return data;
    } catch (err) {
        return null;
    }
}
