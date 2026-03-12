
import { supabaseAdmin } from './supabase-admin';

/**
 * Verify if a user exists in the database (either regular user or organization staff).
 * Returns true if user exists, false otherwise.
 */
export async function verifyUserExists(userId: string): Promise<boolean> {
    if (!userId?.trim()) return false;
    
    // Check users table
    const { data: user } = await supabaseAdmin
        .from('users')
        .select('id')
        .eq('id', userId)
        .single();
    
    if (user) return true;

    // Check organization_staff table
    const { data: staff } = await supabaseAdmin
        .from('organization_staff')
        .select('id')
        .eq('id', userId)
        .single();
        
    return !!staff;
}

/**
 * Get user information by ID (either regular user or organization staff).
 */
export async function getUserById(userId: string) {
    if (!userId?.trim()) return null;
    
    // Try users table first
    const { data: user } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();
        
    if (user) return user;

    // Try organization_staff table
    const { data: staff } = await supabaseAdmin
        .from('organization_staff')
        .select('*')
        .eq('id', userId)
        .single();

    if (staff) {
        // Map staff fields to User interface expectations if needed
        return {
            id: staff.id,
            sender_name: 'Colleague', // Default for staff context 
            sender_email: '', 
            lover_name: staff.name,
            lover_email: staff.email,
            photo_url: null,
            scheduled_for: null,
            is_sent: false,
            key_blob: null, // Staff might not use E2EE or use it differently
            created_at: staff.created_at
        };
    }
    
    return null;
}

/**
 * Get staff information by org slug and staff slug.
 */
export async function getUserBySlugs(orgSlug: string, staffSlug: string) {
    if (!orgSlug || !staffSlug) return null;

    try {
        const { data, error } = await supabaseAdmin
            .from('organization_staff')
            .select('*, organizations!inner(slug)')
            .eq('organizations.slug', orgSlug)
            .eq('slug', staffSlug)
            .single();

        if (error || !data) return null;

        return {
            id: data.id,
            sender_name: 'Colleague',
            sender_email: '',
            lover_name: data.name,
            lover_email: data.email,
            photo_url: null,
            scheduled_for: null,
            is_sent: false,
            key_blob: null,
            created_at: data.created_at
        };
    } catch (err) {
        return null;
    }
}

