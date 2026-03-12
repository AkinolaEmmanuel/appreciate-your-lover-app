
import { supabaseAdmin } from './supabase-admin';

/**
 * Verify if a user exists in the database.
 * Returns true if user exists, false otherwise.
 */
export async function verifyUserExists(userId: string): Promise<boolean> {
    if (!userId?.trim()) return false;
    
    const { data, error } = await supabaseAdmin
        .from('users')
        .select('id')
        .eq('id', userId)
        .single();
        
    return !error && !!data;
}

/**
 * Get user information by ID.
 */
export async function getUserById(userId: string) {
    if (!userId?.trim()) return null;
    
    const { data, error } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
        
    if (error) return null;
    return data;
}
