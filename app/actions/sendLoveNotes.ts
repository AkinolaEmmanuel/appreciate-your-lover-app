'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAccess } from '@/lib/access';
import { deliverLoveNotes, SendResult } from '@/lib/deliverLoveNotes';

const NOT_OWNER: SendResult = { success: false, error: 'Only the person who wrote these notes can send them.' };

async function isOwner(userId: string): Promise<boolean> {
    const access = await getAccess(userId);
    return access?.kind === 'couple' && access.isOwner;
}

/**
 * Send love notes email to the lover immediately
 */
export async function sendLoveNotesNow(userId: string): Promise<SendResult> {
    if (!await isOwner(userId)) return NOT_OWNER;
    const result = await deliverLoveNotes(userId);
    if (result.success) revalidatePath(`/love/${userId}`);
    return result;
}

/**
 * Schedule love notes for a future time. The cron job sends them within the hour.
 */
export async function scheduleLoveNotes(userId: string, sendAt: string): Promise<SendResult> {
    const date = new Date(sendAt);
    const fiveYears = 5 * 365 * 24 * 60 * 60 * 1000;
    if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
        return { success: false, error: 'Please choose a time in the future.' };
    }
    if (date.getTime() > Date.now() + fiveYears) {
        return { success: false, error: 'Please choose a date within the next five years.' };
    }
    return setSchedule(userId, { scheduled_for: date.toISOString(), is_sent: false });
}

export async function cancelSchedule(userId: string): Promise<SendResult> {
    return setSchedule(userId, { scheduled_for: null });
}

async function setSchedule(userId: string, update: { scheduled_for: string | null; is_sent?: boolean }): Promise<SendResult> {
    if (!await isOwner(userId)) return NOT_OWNER;

    const { error } = await supabaseAdmin.from('users').update(update).eq('id', userId);
    if (error) {
        console.error('Error updating schedule:', error);
        return { success: false, error: 'Failed to update the schedule. Please try again.' };
    }
    revalidatePath(`/love/${userId}`);
    return { success: true };
}
