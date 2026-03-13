'use server';

import { Resend } from 'resend';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { unwrapUserKey } from '@/lib/server-utils';
import { escapeHtml } from '@/lib/escapeHtml';

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendResult {
    success: boolean;
    error?: string;
}

/**
 * Send love notes email to the lover immediately
 */
export async function sendLoveNotesNow(userId: string): Promise<SendResult> {
    try {
        // Get user data
        const { data: user, error: userError } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (userError || !user) {
            return { success: false, error: 'Could not find your love link.' };
        }

        // Get appreciations
        const { data: appreciations, error: appError } = await supabaseAdmin
            .from('appreciations')
            .select('*')
            .eq('user_id', userId)
            .order('id', { ascending: false });

        if (appError || !appreciations || appreciations.length === 0) {
            return { success: false, error: 'No love notes found to send.' };
        }

        // Decrypt key if exists
        let decryptedKey = '';
        if (user.key_blob) {
            const unwrapped = unwrapUserKey(user.key_blob);
            if (unwrapped) decryptedKey = unwrapped;
        }

        const appUrl = process.env.APP_URL;
        if (!appUrl) console.warn('APP_URL is missing in environment variables');

        // Clean link without key
        const viewLink = `${appUrl || 'http://localhost:3000'}/love/${userId}?view=receive`;

        // Sanitize names for HTML
        const safeSenderName = escapeHtml(user.sender_name);
        const safeLoverName = escapeHtml(user.lover_name);

        // Build email HTML
        const emailHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#000000;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#000000;padding:40px 20px;">
        <tr>
            <td align="center">
                <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background-color:#0a0a0a;border-radius:24px;border:1px solid rgba(255,255,255,0.06);overflow:hidden;">
                    <!-- Header -->
                    <tr>
                        <td style="padding:40px 32px 24px;text-align:center;">
                            <div style="font-size:48px;margin-bottom:16px;">💕</div>
                            <h1 style="color:#ffffff;font-size:28px;font-weight:800;margin:0 0 8px;">You Have Love Notes!</h1>
                            <p style="color:#999999;font-size:15px;margin:0;">From ${safeSenderName}</p>
                        </td>
                    </tr>
                    <!-- Message -->
                    <tr>
                        <td style="padding:0 32px 24px;">
                            <p style="color:#999999;font-size:15px;line-height:1.6;text-align:center;margin:0;">
                                Hey ${safeLoverName}! 💝<br><br>
                                ${safeSenderName} has written <strong style="color:#E91E63;">${appreciations.length} love note${appreciations.length > 1 ? 's' : ''}</strong> 
                                about things they appreciate about you.
                            </p>
                            
                            ${decryptedKey ? `
                            <div style="background-color:rgba(233, 30, 99, 0.1);border:1px solid rgba(233, 30, 99, 0.3);border-radius:12px;padding:16px;margin:24px 0;text-align:center;">
                                <p style="color:#E91E63;font-size:12px;font-weight:700;text-transform:uppercase;margin:0 0 8px;">Your Secret Access Key</p>
                                <p style="color:#ffffff;font-size:20px;font-family:monospace;letter-spacing:2px;margin:0;user-select:all;">${decryptedKey}</p>
                                <p style="color:#999999;font-size:12px;margin:8px 0 0;">(You will need this to unlock the notes!)</p>
                            </div>
                            ` : ''}

                            <p style="color:#999999;font-size:15px;line-height:1.6;text-align:center;margin:0;">
                                Tap below to reveal them!
                            </p>
                        </td>
                    </tr>
                    <!-- CTA Button -->
                    <tr>
                        <td style="padding:0 32px 32px;text-align:center;">
                            <a href="${viewLink}" style="display:inline-block;background-color:#E91E63;color:#ffffff;text-decoration:none;padding:16px 40px;border-radius:60px;font-size:16px;font-weight:600;">
                                Open My Love Notes 💌
                            </a>
                        </td>
                    </tr>
                    <!-- Preview -->
                    <tr>
                        <td style="padding:0 32px 32px;">
                            <div style="background-color:#141414;border-radius:16px;padding:20px;border:1px solid rgba(255,255,255,0.06);">
                                <p style="color:#555555;font-size:12px;text-transform:uppercase;letter-spacing:1px;margin:0 0 12px;">What's waiting for you</p>
                                <p style="color:#ffffff;font-size:15px;margin:0;">🔒 <strong>${appreciations.length}</strong> encrypted love note${appreciations.length > 1 ? 's' : ''} from ${safeSenderName}</p>
                            </div>
                        </td>
                    </tr>
                    <!-- Footer -->
                    <tr>
                        <td style="padding:0 32px 32px;text-align:center;">
                            <p style="color:#555555;font-size:12px;margin:0;">
                                Made with 💕 by AppreciateYourLover
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;

        // Send email via Resend
        const { error: sendError } = await resend.emails.send({
            from: 'Appreciate Your Lover <no-reply@appreciate.click>',
            to: user.lover_email,
            subject: `💕 ${user.sender_name} has love notes for you!`,
            html: emailHtml,
        });

        if (sendError) {
            console.error('Resend error:', sendError);
            return { success: false, error: `Failed to send email: ${sendError.message}` };
        }

        // Mark as sent in database
        await supabaseAdmin
            .from('users')
            .update({ is_sent: true })
            .eq('id', userId);

        return { success: true };
    } catch (error) {
        console.error('Unexpected error sending love notes:', error);
        return { success: false, error: 'An unexpected error occurred while sending.' };
    }
}

/**
 * Schedule love notes to be sent on a specific date
 */
export async function scheduleLoveNotes(userId: string, targetDate?: string): Promise<SendResult> {
    try {
        let finalDate = targetDate;

        // If no date or "valentine" shorthand, calculate NEXT Valentine's
        if (!targetDate || targetDate === 'valentine') {
            const now = new Date();
            let year = now.getFullYear();
            const valentinesThisYear = new Date(`${year}-02-14T08:00:00Z`);

            if (now > valentinesThisYear) {
                year++;
            }
            finalDate = new Date(`${year}-02-14T08:00:00Z`).toISOString();
        }

        const { error } = await supabaseAdmin
            .from('users')
            .update({ scheduled_for: finalDate })
            .eq('id', userId);

        if (error) {
            console.error('Error scheduling:', error);
            return { success: false, error: 'Failed to schedule. Please try again.' };
        }

        return { success: true };
    } catch (error) {
        console.error('Unexpected error scheduling:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}
