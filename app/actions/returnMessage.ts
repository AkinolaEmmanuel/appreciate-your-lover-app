'use server';

import { supabase } from '@/lib/supabase';
import { Resend } from 'resend';
import { Appreciation } from '@/app/actions/appreciations';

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

    if (!data.content?.trim()) {
        return { success: false, error: 'Content is required' };
    }

    try {
        // Get user data for email notifications
        const { data: user, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', data.userId)
            .single();

        if (userError || !user) {
            return { success: false, error: 'Could not find the love link.' };
        }

        // Insert into return_messages table
        const { data: newMessage, error: insertError } = await supabase
            .from('return_messages')
            .insert({
                user_id: data.userId,
                content: data.content.trim(),
                rating: data.rating,
                category: data.category || null,
                image_url: data.imageUrl || null,
            })
            .select()
            .single();

        if (insertError) {
            console.error('Error creating return message:', insertError);
            return { success: false, error: 'Failed to save your message.' };
        }

        // Send email notification (debounced or on first message?)
        // For now, let's keep it simple and notify on every message,
        // but typically you'd want to batch these or notify only on the first one of the session.
        // I will implement a check to see if we already notified recently to avoid spam if desired,
        // but for MVP, let's just send the notification.

        const appUrl = process.env.APP_URL || 'http://localhost:3000';
        const dashboardLink = `${appUrl}/love/${data.userId}`;

        const emailHtml = `
<!DOCTYPE html>
<html>
<body style="background:#000; color:#fff; font-family:sans-serif; padding:20px;">
  <div style="max-width:500px; margin:0 auto; background:#111; padding:30px; border-radius:12px; border:1px solid #333;">
    <h1 style="color:#E91E63; margin-top:0;">New Love Note! 💌</h1>
    <p><strong>${user.lover_name}</strong> sent you a return appreciation:</p>
    <div style="background:#000; padding:15px; border-radius:8px; border-left:4px solid #E91E63; margin:20px 0;">
      <p style="margin:0; font-style:italic;">"${data.content}"</p>
    </div>
    <a href="${dashboardLink}" style="display:inline-block; background:#E91E63; color:#fff; text-decoration:none; padding:12px 24px; border-radius:30px; font-weight:bold;">
      View on Dashboard
    </a>
  </div>
</body>
</html>`;

        await resend.emails.send({
            from: 'AppreciateYourLover <onboarding@resend.dev>',
            to: user.sender_email,
            subject: `💌 ${user.lover_name} sent you a love note!`,
            html: emailHtml,
        });

        return { success: true, message: newMessage };
    } catch (error) {
        console.error('Unexpected error creating return message:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Get return messages for a user (couple)
 */
export async function getReturnMessages(userId: string) {
    try {
        const { data: messages, error } = await supabase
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
