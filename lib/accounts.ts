import 'server-only';
import { supabaseAdmin } from './supabase-admin';
import { generateCoupleId } from './generateCoupleId';
import { generateRandomKey, wrapUserKey } from './server-utils';
import { PendingRegistration } from './session';

async function latestCoupleId(column: 'sender_email' | 'lover_email', email: string): Promise<string | null> {
    const { data, error } = await supabaseAdmin
        .from('users').select('id').eq(column, email)
        .order('created_at', { ascending: false }).limit(1);
    if (error) throw error;
    return data?.[0]?.id ?? null;
}

async function staffPath(email: string): Promise<string | null> {
    const { data, error } = await supabaseAdmin
        .from('organization_staff').select('slug, organizations!inner(slug)').eq('email', email)
        .order('created_at', { ascending: false }).limit(1);
    if (error) throw error;
    const staff = data?.[0] as unknown as { slug: string; organizations: { slug: string } } | undefined;
    return staff ? `/love/${staff.organizations.slug}/${staff.slug}` : null;
}

async function adminPath(email: string): Promise<string | null> {
    const { data, error } = await supabaseAdmin
        .from('organizations').select('slug').eq('admin_email', email).limit(1);
    if (error) throw error;
    return data?.[0] ? `/manage/${data[0].slug}` : null;
}

/** Where a verified email should land, or null if it has no account. */
export async function findHomePath(email: string, area: 'lovers' | 'organizations'): Promise<string | null> {
    const couplePath = async () => {
        const id = await latestCoupleId('sender_email', email) ?? await latestCoupleId('lover_email', email);
        return id ? `/love/${id}` : null;
    };
    return area === 'organizations'
        ? await adminPath(email) ?? await staffPath(email) ?? await couplePath()
        : await couplePath() ?? await staffPath(email) ?? await adminPath(email);
}

/** Creates the couple once the sender's email is verified. Keeps an existing one. */
export async function ensureCouple(senderEmail: string, registration: PendingRegistration): Promise<string> {
    const existing = await latestCoupleId('sender_email', senderEmail);
    if (existing) return existing;

    const id = generateCoupleId();
    const { error } = await supabaseAdmin.from('users').insert({
        id,
        sender_name: registration.senderName,
        sender_email: senderEmail,
        lover_name: registration.loverName,
        lover_email: registration.loverEmail,
        photo_url: null,
        scheduled_for: null,
        is_sent: false,
        key_blob: wrapUserKey(generateRandomKey()),
    });
    if (error) throw error;
    return id;
}

/** Accounts from before encryption get a key the first time their owner signs in. */
export async function addMissingKeys(senderEmail: string) {
    const { data, error } = await supabaseAdmin
        .from('users').select('id').eq('sender_email', senderEmail).is('key_blob', null);
    if (error) throw error;
    for (const { id } of data ?? []) {
        const { error: updateError } = await supabaseAdmin
            .from('users').update({ key_blob: wrapUserKey(generateRandomKey()) }).eq('id', id).is('key_blob', null);
        if (updateError) throw updateError;
    }
}
