'use server';

import { User } from '@/lib/supabase';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { generateCoupleId, validateLoverData } from '@/lib/generateCoupleId';

export interface RegisterResult {
    success: boolean;
    user?: User;
    coupleId?: string;
    isNewUser?: boolean;
    error?: string;
}

export interface RegisterData {
    senderName: string;
    senderEmail: string;
    loverName: string;
    loverEmail: string;
}

/**
 * Registers a new couple or retrieves an existing one.
 * This is the core "mail-linked ID" logic:
 * - If the email pair already exists, return their existing ID
 * - If not, create a new entry with a deterministic ID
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

    // Generate deterministic couple ID
    const coupleId = generateCoupleId(data.senderEmail, data.loverEmail);

    try {
        // First, check if this couple already exists
        const { data: existingUser, error: fetchError } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('id', coupleId)
            .single();

        // If user exists, return them (retrieval flow)
        if (existingUser && !fetchError) {
            return {
                success: true,
                user: existingUser,
                coupleId,
                isNewUser: false,
            };
        }

        // If not found (PGRST116), create a new user
        if (fetchError?.code === 'PGRST116') {
            const { data: newUser, error: insertError } = await supabaseAdmin
                .from('users')
                .insert({
                    id: coupleId,
                    sender_name: data.senderName.trim(),
                    sender_email: data.senderEmail.toLowerCase().trim(),
                    lover_name: data.loverName.trim(),
                    lover_email: data.loverEmail.toLowerCase().trim(),
                    photo_url: null,
                    scheduled_for: null,
                    is_sent: false,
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
        }

        // Some other error occurred
        console.error('Error fetching couple:', fetchError);
        return { success: false, error: 'Something went wrong. Please try again.' };

    } catch (error) {
        console.error('Unexpected error:', error);
        return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
}

/**
 * Quick login by email - finds all couples associated with an email
 */
export async function loginByEmail(email: string): Promise<RegisterResult> {
    const normalizedEmail = email.toLowerCase().trim();

    if (!normalizedEmail) {
        return { success: false, error: 'Email is required' };
    }

    try {
        const { data: users, error } = await supabaseAdmin
            .from('users')
            .select('*')
            .or(`sender_email.eq.${normalizedEmail},lover_email.eq.${normalizedEmail}`)
            .order('created_at', { ascending: false })
            .limit(1);

        if (error) {
            console.error('Error during login:', error);
            return { success: false, error: 'Login failed. Please try again.' };
        }

        if (!users || users.length === 0) {
            return { success: false, error: 'No love link found with this email. Create one first!' };
        }

        return {
            success: true,
            user: users[0],
            coupleId: users[0].id,
            isNewUser: false,
        };
    } catch (error) {
        console.error('Unexpected error during login:', error);
        return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
}
