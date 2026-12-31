'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { ReturnMessageSchema } from '@/lib/schemas';
import { Appreciation, ActionResult } from '@/lib/types';
import { emailService } from '@/lib/email';
import { canReadNotes, canReply, getAccess, isOwnImageUrl } from '@/lib/access';

/**
 * Create a structured return appreciation from the receiver
 */
export async function createReturnMessage(data: {
    userId: string;
    content: string;
    rating: number;
    category?: string;
    imageUrl?: string;
}): Promise<ActionResult<Appreciation>> {
    if (!data.userId?.trim()) {
        return { success: false, error: 'User ID is required' };
    }

    const validation = ReturnMessageSchema.safeParse(data);

    if (!validation.success) {
        return { success: false, error: validation.error.issues[0].message };
    }

    const { content, rating, imageUrl } = validation.data;

    try {
        const access = await getAccess(data.userId);
        if (!access || !canReply(access)) {
            return { success: false, error: 'You do not have access to reply here. Please sign in again.' };
        }
        if (!isOwnImageUrl(imageUrl, data.userId)) return { success: false, error: 'Invalid image.' };

        // Enforce max return messages limit (20) to prevent spam
        const { count, error: countError } = await supabaseAdmin
            .from('return_messages')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', data.userId);

        if (countError) {
            console.error('Error checking return message count:', countError);
            return { success: false, error: 'Failed to check limit.' };
        }

        if (count !== null && count >= 20) {
            return { success: false, error: 'Maximum of 20 return messages reached.' };
        }

        // Insert into return_messages table
        const { data: newMessage, error: insertError } = await supabaseAdmin
            .from('return_messages')
            .insert({
                user_id: data.userId,
                content: content,
                rating: rating,
                category: data.category || null,
                image_url: imageUrl || null,
            })
            .select()
            .single();

        if (insertError) {
            console.error('Error creating return message:', insertError);
            return { success: false, error: 'Failed to save your message.' };
        }

        if (access.kind === 'couple') {
            await emailService.sendReturnMessageNotification({
                to: access.couple.sender_email,
                loverName: access.couple.lover_name,
                content,
                userId: data.userId,
            });
        }

        return { success: true, data: newMessage };
    } catch (error) {
        console.error('Unexpected error creating return message:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Get return messages for a user (couple)
 */
export async function getReturnMessages(userId: string): Promise<ActionResult<Appreciation[]>> {
    try {
        const access = await getAccess(userId);
        if (!access || !canReadNotes(access)) return { success: false, data: [] };

        const { data: messages, error } = await supabaseAdmin
            .from('return_messages')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching return messages:', error);
            return { success: false, data: [] };
        }

        return { success: true, data: messages || [] };
    } catch (error) {
        console.error('Unexpected error fetching return messages:', error);
        return { success: false, data: [] };
    }
}
