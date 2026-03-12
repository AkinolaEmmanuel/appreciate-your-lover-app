'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { generateCoupleId } from '@/lib/generateCoupleId';

import { slugify } from '@/lib/utils';

export interface OrgRegisterData {
    orgName: string;
    adminName: string;
    adminEmail: string;
    deadline?: string;
}

export interface OrgRegisterResult {
    success: boolean;
    orgId?: string;
    orgSlug?: string;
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

    try {
        const { data: org, error } = await supabaseAdmin
            .from('organizations')
            .insert({
                name: data.orgName.trim(),
                slug: slug,
                admin_name: data.adminName.trim(),
                admin_email: data.adminEmail.toLowerCase().trim(),
                deadline: data.deadline || null,
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating organization:', error);
            if (error.code === '23505') return { success: false, error: 'An organization with this name already exists.' };
            return { success: false, error: 'Failed to create organization. Please try again.' };
        }

        return {
            success: true,
            orgId: org.id,
            orgSlug: org.slug
        };
    } catch (error) {
        console.error('Unexpected error:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Registers a new staff member for an organization.
 */
export async function registerStaff(orgId: string, name: string, email: string) {
    const personSlug = slugify(name);

    try {
        const { data: staff, error } = await supabaseAdmin
            .from('organization_staff')
            .insert({
                org_id: orgId,
                name: name.trim(),
                slug: personSlug,
                email: email.toLowerCase().trim(),
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating staff:', error);
            if (error.code === '23505') return { success: false, error: 'This person is already registered in this organization.' };
            return { success: false, error: 'Failed to add staff member.' };
        }

        return {
            success: true,
            staffId: staff.id,
            staffSlug: staff.slug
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

        // For orgs, we use the ID for now as the primary route, but the slug is available
        return { 
            success: true, 
            id: data.id,
            orgSlug: (data as any).organizations.slug,
            staffSlug: data.slug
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
