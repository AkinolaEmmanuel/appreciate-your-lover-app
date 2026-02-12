'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';

export interface LoginResult {
    success: boolean;
    coupleId?: string;
    error?: string;
}

export async function loginByEmail(email: string): Promise<LoginResult> {
    const normalizedEmail = email.toLowerCase().trim();

    // Check if email exists as sender or lover
    const { data, error } = await supabaseAdmin
        .from('users')
        .select('id')
        .or(`sender_email.eq.${normalizedEmail},lover_email.eq.${normalizedEmail}`)
        .limit(1)
        .single();

    if (error || !data) {
        return {
            success: false,
            error: 'No account found with this email. Create a new love link!',
        };
    }

    return {
        success: true,
        coupleId: data.id,
    };
}
