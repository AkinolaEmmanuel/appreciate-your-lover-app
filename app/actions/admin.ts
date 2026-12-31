'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getManagedOrganization, revealOrganization } from '@/lib/organizations';
import { ActionResult } from '@/lib/types';

const NOT_ADMIN = 'You need to be signed in as this workspace\'s admin.';
const OptionalDate = z.iso.date().or(z.literal('')).transform((value) => value || null);

const SettingsSchema = z.object({
    orgId: z.string(),
    accessType: z.enum(['immediate', 'scheduled', 'hidden']),
    revealDate: OptionalDate,
    deadline: OptionalDate,
}).refine((data) => data.accessType !== 'scheduled' || data.revealDate, 'Please choose a reveal date.');

export async function updateWorkspace(input: z.input<typeof SettingsSchema>): Promise<ActionResult<string>> {
    const parsed = SettingsSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
    const { orgId, accessType, revealDate, deadline } = parsed.data;

    const org = await getManagedOrganization('id', orgId);
    if (!org) return { success: false, error: NOT_ADMIN };

    // Revealing also emails staff, so it goes through revealOrganization below
    const isReveal = accessType === 'immediate' && !!org.access_type && org.access_type !== 'immediate';
    const { error } = await supabaseAdmin.from('organizations').update({
        deadline,
        ...(isReveal ? {} : {
            access_type: accessType,
            reveal_date: accessType === 'scheduled' ? revealDate : null,
        }),
    }).eq('id', org.id);
    if (error) {
        console.error('Error updating workspace:', error);
        return { success: false, error: 'Failed to save settings. Please try again.' };
    }

    let message = 'Settings saved';
    if (isReveal) {
        try {
            const { emailed } = await revealOrganization(org.id, org.access_type!);
            message = emailed
                ? 'Notes revealed. Your team has been emailed.'
                : 'Notes revealed, but we could not email your team. Please let them know.';
        } catch (err) {
            console.error('Error revealing notes:', err);
            return { success: false, error: 'Failed to reveal notes. Please try again.' };
        }
    }

    revalidatePath(`/manage/${org.slug}`);
    return { success: true, data: message };
}

/** Removes a staff member along with every note, reply and image left for them. */
export async function removeStaff(orgId: string, staffId: string): Promise<ActionResult> {
    const org = await getManagedOrganization('id', orgId);
    if (!org) return { success: false, error: NOT_ADMIN };
    if (typeof staffId !== 'string') return { success: false, error: 'Staff member not found.' };

    const { data: staff } = await supabaseAdmin
        .from('organization_staff').select('id').eq('id', staffId).eq('org_id', org.id).maybeSingle();
    if (!staff) return { success: false, error: 'Staff member not found.' };

    for (const table of ['appreciations', 'return_messages']) {
        const { error } = await supabaseAdmin.from(table).delete().eq('user_id', staff.id);
        if (error) {
            console.error(`Error deleting ${table}:`, error);
            return { success: false, error: 'Failed to remove staff member. Please try again.' };
        }
    }
    const { error } = await supabaseAdmin.from('organization_staff').delete().eq('id', staff.id).eq('org_id', org.id);
    if (error) {
        console.error('Error removing staff:', error);
        return { success: false, error: 'Failed to remove staff member. Please try again.' };
    }

    const bucket = supabaseAdmin.storage.from('love-images');
    const { data: images, error: listError } = await bucket.list(staff.id, { limit: 1000 });
    if (images?.length) {
        const { error: removeError } = await bucket.remove(images.map((image) => `${staff.id}/${image.name}`));
        if (removeError) console.error('Error deleting images:', removeError);
    } else if (listError) {
        console.error('Error listing images:', listError);
    }

    revalidatePath(`/manage/${org.slug}`);
    return { success: true };
}
