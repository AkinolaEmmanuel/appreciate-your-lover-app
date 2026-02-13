'use server';

import { User } from '@/lib/supabase';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { generateCoupleId, validateLoverData } from '@/lib/generateCoupleId';
import { wrapUserKey, unwrapUserKey } from '@/lib/server-utils';
import { escapeHtml } from '@/lib/escapeHtml';
import { Resend } from 'resend';
import crypto from 'node:crypto';

const resend = new Resend(process.env.RESEND_API_KEY);

/** Generate a 256-bit AES key (server-side equivalent of client generateEncryptionKey) */
function generateServerKey(): string {
    return crypto.randomBytes(32).toString('base64url');
}

/**
 * For legacy users without a key_blob, generates a new key, wraps it,
 * and stores it in the database. Returns the plaintext key.
 */
async function upgradeToEncryption(userId: string): Promise<string> {
    const newKey = generateServerKey();
    const wrapped = wrapUserKey(newKey);
    await supabaseAdmin
        .from('users')
        .update({ key_blob: wrapped })
        .eq('id', userId);
    return newKey;
}

export interface RegisterResult {
    success: boolean;
    user?: User;
    coupleId?: string;
    isNewUser?: boolean;
    encryptionKey?: string;
    error?: string;
}

export interface RegisterData {
    senderName: string;
    senderEmail: string;
    loverName: string;
    loverEmail: string;
    encryptionKey?: string; // Client-generated key
}

/**
 * Registers a new couple or retrieves an existing one.
 */
export async function registerOrRetrieveCouple(data: RegisterData): Promise<RegisterResult> {
    // Validate input data
    const validation = validateLoverData({
        senderName: data.senderName,
        senderEmail: data.senderEmail,
        loverName: data.loverName,
        loverEmail: data.loverEmail,
    });

    if (!validation.isValid) {
        return { success: false, error: validation.error };
    }

    // Generate couple ID (now typically nanoid, so this is for new users)
    // NOTE: For existing users, we need to find them by EMAIL, not by generating ID again (since ID is random now).
    // The client calling this for *registration* implies a NEW intent, but we should safeguard against duplicates.

    // Check if emails already exist
    const normalizedSender = data.senderEmail.toLowerCase().trim();
    const normalizedLover = data.loverEmail.toLowerCase().trim();

    try {
        // Check for existing couple by sender email
        const { data: existingUsers, error: searchError } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('sender_email', normalizedSender)
            .limit(1);

        // If existing user found, return their existing key (decrypted)
        if (existingUsers && existingUsers.length > 0) {
            const user = existingUsers[0];

            // Decrypt and return the EXISTING key so the client shows the correct one
            let existingKey: string | undefined;
            if (user.key_blob) {
                const unwrapped = unwrapUserKey(user.key_blob);
                if (unwrapped) existingKey = unwrapped;
            }

            return {
                success: true,
                user: user,
                coupleId: user.id,
                isNewUser: false,
                encryptionKey: existingKey,
            };
        }

        // Create NEW user
        const coupleId = generateCoupleId(); // Nanoid
        let keyBlob: string | null = null;

        if (data.encryptionKey) {
            keyBlob = wrapUserKey(data.encryptionKey);
        }

        const { data: newUser, error: insertError } = await supabaseAdmin
            .from('users')
            .insert({
                id: coupleId,
                sender_name: data.senderName.trim(),
                sender_email: normalizedSender,
                lover_name: data.loverName.trim(),
                lover_email: normalizedLover,
                photo_url: null,
                scheduled_for: null,
                is_sent: false,
                key_blob: keyBlob, // Store wrapped key
            })
            .select()
            .single();

        if (insertError) {
            console.error('Error creating couple:', JSON.stringify(insertError, null, 2));
            return { success: false, error: 'Failed to create your love link. Please try again.' };
        }

        return {
            success: true,
            user: newUser,
            coupleId,
            isNewUser: true,
        };

    } catch (error) {
        console.error('Unexpected error:', error);
        return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
}

/**
 * Login by email - finds user and optionally sends recovery email with key.
 * @param skipEmail - If true, just look up the account (for direct login with client-stored key). If false, send email with key.
 */
export async function loginByEmail(email: string, skipEmail: boolean = false): Promise<RegisterResult> {
    const normalizedEmail = email.toLowerCase().trim();

    if (!normalizedEmail) {
        return { success: false, error: 'Email is required' };
    }

    try {
        // Only match sender_email — the lover should use dual-email login
        const { data: users, error } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('sender_email', normalizedEmail)
            .order('created_at', { ascending: false })
            .limit(1);

        if (error || !users || users.length === 0) {
            return { success: false, error: 'No love link found. Please create one!' };
        }

        const user = users[0];

        // If skipEmail, just return the coupleId for direct login
        if (skipEmail) {
            return {
                success: true,
                user: user,
                coupleId: user.id,
                isNewUser: false,
            };
        }

        // Decrypt key for email recovery — or generate one for legacy users
        let decryptedKey = '';
        if (user.key_blob) {
            const unwrapped = unwrapUserKey(user.key_blob);
            if (unwrapped) decryptedKey = unwrapped;
        } else {
            // Legacy user — upgrade them to encryption
            decryptedKey = await upgradeToEncryption(user.id);
        }

        const appUrl = process.env.APP_URL || 'http://localhost:3000';
        const dashboardLink = `${appUrl}/love/${user.id}`;

        // Send recovery email with key shown in body (NOT in URL)
        await resend.emails.send({
            from: 'Appreciate Your Lover <no-reply@appreciate.click>',
            to: normalizedEmail,
            subject: '🔑 Your Love Notes Recovery',
            html: `
            <!DOCTYPE html>
            <html>
            <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
            <body style="margin:0;padding:0;background-color:#000000;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#000000;padding:40px 20px;">
                    <tr><td align="center">
                        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#0a0a0a;border-radius:24px;border:1px solid rgba(255,255,255,0.06);overflow:hidden;">
                            <tr><td style="padding:40px 32px 24px;text-align:center;">
                                <div style="font-size:36px;margin-bottom:16px;">🔑</div>
                                <h1 style="color:#ffffff;font-size:24px;font-weight:800;margin:0 0 8px;">Your Love Notes Recovery</h1>
                                <p style="color:#999999;font-size:14px;margin:0;">Hey ${escapeHtml(user.sender_name)}!</p>
                            </td></tr>
                            ${decryptedKey ? `
                            <tr><td style="padding:0 32px 24px;">
                                <div style="background-color:rgba(233, 30, 99, 0.1);border:1px solid rgba(233, 30, 99, 0.3);border-radius:12px;padding:20px;text-align:center;">
                                    <p style="color:#E91E63;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin:0 0 10px;">Your Secret Key</p>
                                    <p style="color:#ffffff;font-size:18px;font-family:monospace;letter-spacing:1px;margin:0;user-select:all;word-break:break-all;">${decryptedKey}</p>
                                </div>
                                <p style="color:#666;font-size:12px;text-align:center;margin:12px 0 0;">Copy this key, then use it on the login page.</p>
                            </td></tr>
                            ` : ''}
                            <tr><td style="padding:0 32px 32px;text-align:center;">
                                <a href="${dashboardLink}" style="display:inline-block;background-color:#E91E63;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:60px;font-size:15px;font-weight:600;">
                                    Go to Login Page
                                </a>
                            </td></tr>
                            <tr><td style="padding:0 32px 32px;text-align:center;">
                                <p style="color:#555555;font-size:12px;margin:0;">Made with 💕 by AppreciateYourLover</p>
                            </td></tr>
                        </table>
                    </td></tr>
                </table>
            </body>
            </html>
            `
        });

        return {
            success: true,
            user: user,
            coupleId: user.id,
            isNewUser: false,
        };
    } catch (error) {
        console.error('Unexpected error during login:', error);
        return { success: false, error: 'Login failed. Please try again.' };
    }
}


/**
 * Login by both emails - validates both sender and lover emails match,
 * then decrypts and returns the encryption key.
 * This is the fallback for users who lost their secret key.
 */
export async function loginByBothEmails(
    senderEmail: string,
    loverEmail: string
): Promise<RegisterResult> {
    const normalizedSender = senderEmail.toLowerCase().trim();
    const normalizedLover = loverEmail.toLowerCase().trim();

    if (!normalizedSender || !normalizedLover) {
        return { success: false, error: 'Both emails are required' };
    }

    try {
        // Find user where BOTH emails match (try sender=A,lover=B first, then reversed)
        let { data: users, error } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('sender_email', normalizedSender)
            .eq('lover_email', normalizedLover)
            .limit(1);

        // If not found, try reversed (sender entered lover's email first)
        if (!users || users.length === 0) {
            const reversed = await supabaseAdmin
                .from('users')
                .select('*')
                .eq('sender_email', normalizedLover)
                .eq('lover_email', normalizedSender)
                .limit(1);
            users = reversed.data;
            error = reversed.error;
        }

        if (error || !users || users.length === 0) {
            return { success: false, error: 'No matching love link found. Make sure both emails are correct.' };
        }

        const user = users[0];

        // Decrypt the key — or generate one for legacy users
        let decryptedKey: string | undefined;
        if (user.key_blob) {
            const unwrapped = unwrapUserKey(user.key_blob);
            if (unwrapped) decryptedKey = unwrapped;
        } else {
            // Legacy user — upgrade them to encryption
            decryptedKey = await upgradeToEncryption(user.id);
        }

        return {
            success: true,
            user: user,
            coupleId: user.id,
            encryptionKey: decryptedKey,
            isNewUser: false,
        };
    } catch (error) {
        console.error('Unexpected error during dual-email login:', error);
        return { success: false, error: 'Login failed. Please try again.' };
    }
}
