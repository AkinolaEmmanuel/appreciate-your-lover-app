import 'server-only';
import { supabaseAdmin } from './supabase-admin';
import { getSessionEmail } from './session';
import { emailService } from './email';

export type AccessType = 'immediate' | 'scheduled' | 'hidden';

export interface Organization {
    id: string;
    name: string;
    slug: string;
    admin_email: string;
    access_type: AccessType | null;
    reveal_date: string | null;
    deadline: string | null;
}

const COLUMNS = 'id, name, slug, admin_email, access_type, reveal_date, deadline';

/** The organization, only if the signed-in visitor is its admin. */
export async function getManagedOrganization(column: 'id' | 'slug', value: unknown): Promise<Organization | null> {
    const email = await getSessionEmail();
    if (!email || typeof value !== 'string' || !value) return null;
    const { data } = await supabaseAdmin.from('organizations').select(COLUMNS).eq(column, value).maybeSingle();
    return data && data.admin_email.toLowerCase() === email ? data as Organization : null;
}

/** Other workspaces run by the same admin. */
export async function getOtherOrganizations(org: Organization): Promise<Pick<Organization, 'name' | 'slug'>[]> {
    const { data } = await supabaseAdmin
        .from('organizations').select('id, name, slug').eq('admin_email', org.admin_email);
    return (data ?? []).filter((other) => other.id !== org.id).map(({ name, slug }) => ({ name, slug }));
}

export interface StaffSummary {
    id: string;
    name: string;
    email: string;
    slug: string;
    noteCount: number;
}

/** Staff with how many notes each has. Admins see counts, never the notes themselves. */
export async function getStaffSummaries(orgId: string): Promise<StaffSummary[]> {
    const { data, error } = await supabaseAdmin
        .from('organization_staff').select('id, name, email, slug').eq('org_id', orgId).order('name');
    if (error) throw error;
    return Promise.all((data ?? []).map(async (staff) => {
        const { count, error: countError } = await supabaseAdmin
            .from('appreciations').select('*', { count: 'exact', head: true }).eq('user_id', staff.id);
        if (countError) throw countError;
        return { ...staff, noteCount: count ?? 0 };
    }));
}

/**
 * Reveals a workspace's notes and emails its staff. The switch to 'immediate' also
 * marks the reveal as announced, so staff are emailed once.
 */
export async function revealOrganization(orgId: string, from: AccessType): Promise<{ revealed: boolean; emailed: boolean }> {
    const { data: orgs, error } = await supabaseAdmin
        .from('organizations').update({ access_type: 'immediate' })
        .eq('id', orgId).eq('access_type', from).select('name, slug');
    if (error) throw error;
    const org = orgs?.[0];
    if (!org) return { revealed: false, emailed: false };

    try {
        const { data: staff, error: staffError } = await supabaseAdmin
            .from('organization_staff').select('name, email, slug').eq('org_id', orgId);
        if (staffError) throw staffError;
        await emailService.sendRevealEmails({ orgName: org.name, orgSlug: org.slug, staff: staff ?? [] });
        return { revealed: true, emailed: true };
    } catch (err) {
        console.error('Failed to send reveal emails:', err);
        return { revealed: true, emailed: false };
    }
}
