import 'server-only';
import { supabaseAdmin } from './supabase-admin';
import { getSessionEmail, hasRecipientCookie } from './session';
import { User } from './types';

export interface StaffRecord {
    id: string;
    name: string;
    slug: string;
    email: string;
    created_at: string;
    organizations: {
        slug: string;
        name: string;
        access_type: 'immediate' | 'scheduled' | 'hidden' | null;
        reveal_date: string | null;
        deadline: string | null;
    };
}

export type Access =
    | { kind: 'couple'; couple: User; isOwner: boolean; isRecipient: boolean }
    | { kind: 'staff'; staff: StaffRecord; isStaffMember: boolean; isRevealed: boolean; isClosed: boolean };

const STAFF_COLUMNS = 'id, name, slug, email, created_at, organizations!inner(slug, name, access_type, reveal_date, deadline)';

function isRevealed({ access_type, reveal_date }: StaffRecord['organizations']): boolean {
    if (access_type === 'hidden') return false;
    if (access_type === 'scheduled') return !!reveal_date && new Date(reveal_date) <= new Date();
    return true;
}

/** The deadline is the last day notes are accepted, so it closes when that day ends (UTC). */
function isClosed({ deadline }: StaffRecord['organizations']): boolean {
    return !!deadline && Date.now() >= Date.parse(deadline.slice(0, 10)) + 24 * 60 * 60 * 1000;
}

async function staffAccess(staff: StaffRecord): Promise<Access> {
    const email = await getSessionEmail();
    return {
        kind: 'staff',
        staff,
        isStaffMember: !!email && email === staff.email.toLowerCase(),
        isRevealed: isRevealed(staff.organizations),
        isClosed: isClosed(staff.organizations),
    };
}

/**
 * Looks up a couple or staff member and works out what the current visitor may do.
 * Knowing an ID grants nothing by itself: every action must check the returned flags.
 */
export async function getAccess(id: unknown): Promise<Access | null> {
    if (typeof id !== 'string' || !id.trim()) return null;

    const { data: couple } = await supabaseAdmin.from('users').select('*').eq('id', id).maybeSingle();
    if (couple) {
        const email = await getSessionEmail();
        return {
            kind: 'couple',
            couple,
            isOwner: !!email && email === couple.sender_email.toLowerCase(),
            isRecipient: (!!email && email === couple.lover_email.toLowerCase()) || await hasRecipientCookie(id),
        };
    }

    const { data: staff } = await supabaseAdmin
        .from('organization_staff').select(STAFF_COLUMNS).eq('id', id).maybeSingle();
    return staff ? staffAccess(staff as unknown as StaffRecord) : null;
}

export async function getStaffAccessBySlugs(orgSlug: string, staffSlug: string) {
    const { data: staff } = await supabaseAdmin
        .from('organization_staff')
        .select(STAFF_COLUMNS)
        .eq('organizations.slug', orgSlug)
        .eq('slug', staffSlug)
        .maybeSingle();
    if (!staff) return null;
    const access = await staffAccess(staff as unknown as StaffRecord);
    return access.kind === 'staff' ? access : null;
}

export function canReadNotes(access: Access): boolean {
    return access.kind === 'couple'
        ? access.isOwner || access.isRecipient
        : access.isStaffMember && access.isRevealed;
}

/** Couples: only the owner writes. Staff: anyone holding the link may leave a note until the deadline. */
export function canAddNotes(access: Access): boolean {
    return access.kind === 'couple' ? access.isOwner : !access.isClosed;
}

export function canEditNotes(access: Access): boolean {
    return access.kind === 'couple' ? access.isOwner : canReadNotes(access);
}

/** Couples only: staff notes come from many colleagues, so a reply would reach nobody. */
export function canReply(access: Access): boolean {
    return access.kind === 'couple' && access.isRecipient;
}

/** Images must come from our own upload folder for this record. */
export function isOwnImageUrl(url: string | null | undefined, id: string): boolean {
    if (!url) return true;
    return url.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/love-images/${id}/`);
}
