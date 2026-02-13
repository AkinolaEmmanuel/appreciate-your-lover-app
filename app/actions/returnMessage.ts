'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { Resend } from 'resend';
import { Appreciation } from '@/app/actions/appreciations';
import { ReturnMessageSchema } from '@/lib/schemas';
import { escapeHtml } from '@/lib/escapeHtml';

const resend = new Resend(process.env.RESEND_API_KEY);


export interface ReturnMessageResult {
    success: boolean;
    message?: Appreciation; // Reuse the Appreciation type as structure is identical
    error?: string;
}

/**
 * Create a structured return appreciation from the receiver
 */
export async function createReturnMessage(data: {
    userId: string;
    content: string;
    rating: number;
    category?: string;
    imageUrl?: string;
}): Promise<ReturnMessageResult> {
    if (!data.userId?.trim()) {
        return { success: false, error: 'User ID is required' };
    }

    const validation = ReturnMessageSchema.safeParse(data);

    if (!validation.success) {
        return { success: false, error: validation.error.issues[0].message };
    }

    const { content, rating, imageUrl } = validation.data;

    try {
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

        // Get user data for email notifications
        const { data: user, error: userError } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('id', data.userId)
            .single();

        if (userError || !user) {
            return { success: false, error: 'Could not find the love link.' };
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

        const appUrl = process.env.APP_URL;
        if (!appUrl) {
            console.error('APP_URL is missing in environment variables');
            // We proceed but links might be broken if not handled, or we can fallback to localhost for dev
        }
        const dashboardLink = `${appUrl || 'http://localhost:3000'}/love/${data.userId}`;

        const emailHtml = `
<!DOCTYPE html>
<html>
<body style="background:#000; color:#fff; font-family:sans-serif; padding:20px;">
  <div style="max-width:500px; margin:0 auto; background:#111; padding:30px; border-radius:12px; border:1px solid #333;">
    <h1 style="color:#E91E63; margin-top:0;">New Love Note! 💌</h1>
    <p><strong>${escapeHtml(user.lover_name)}</strong> sent you a return appreciation:</p>
    <div style="background:#000; padding:15px; border-radius:8px; border-left:4px solid #E91E63; margin:20px 0;">
      <p style="margin:0; font-style:italic;">&quot;${escapeHtml(content)}&quot;</p>
    </div>
    <a href="${dashboardLink}" style="display:inline-block; background:#E91E63; color:#fff; text-decoration:none; padding:12px 24px; border-radius:30px; font-weight:bold;">
      View on Dashboard
    </a>
  </div>
</body>
</html>`;

        await resend.emails.send({
            from: 'Appreciate Your Lover <no-reply@appreciate.click>',
            to: user.sender_email,
            subject: `💌 ${user.lover_name} sent you a love note!`,
            html: emailHtml,
        });

        // We don't need revalidatePath here strictly if fetched via React Query and invalidated,
        // but it doesn't hurt for initial load consistency.
        // revalidatePath(`/love/${data.userId}`); 

        return { success: true, message: newMessage };
    } catch (error) {
        console.error('Unexpected error creating return message:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Get return messages for a user (couple)
 */
export async function getReturnMessages(userId: string): Promise<{ success: boolean; messages: Appreciation[], error?: string }> {
    try {
        const { data: messages, error } = await supabaseAdmin
            .from('return_messages')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching return messages:', error);
            return { success: false, messages: [] };
        }

        return { success: true, messages: messages || [] };
    } catch (error) {
        console.error('Unexpected error fetching return messages:', error);
        return { success: false, messages: [] };
    }
}
