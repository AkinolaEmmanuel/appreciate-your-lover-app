'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { revalidatePath } from 'next/cache';
import { AppreciationSchema } from '@/lib/schemas';

export interface Appreciation {
    id: string;
    user_id: string;
    content: string;
    rating: number;
    category: string | null;
    image_url: string | null;
    created_at?: string;
}

export interface AppreciationResult {
    success: boolean;
    appreciation?: Appreciation;
    appreciations?: Appreciation[];
    error?: string;
}

/**
 * Create a new appreciation entry
 */
export async function createAppreciation(data: {
    userId: string;
    content: string;
    rating: number;
    category?: string;
    imageUrl?: string;
}): Promise<AppreciationResult> {
    if (!data.userId?.trim()) {
        return { success: false, error: 'User ID is required' };
    }

    const validation = AppreciationSchema.safeParse(data);

    if (!validation.success) {
        return { success: false, error: validation.error.issues[0].message };
    }

    const { content, rating, category, imageUrl } = validation.data;

    try {
        // Verify the user exists first
        const { data: userExists, error: userCheckError } = await supabaseAdmin
            .from('users')
            .select('id')
            .eq('id', data.userId)
            .single();

        if (userCheckError || !userExists) {
            return { success: false, error: 'Invalid love link.' };
        }

        // Enforce max appreciations limit (e.g., 50) to prevent spam
        const { count, error: countError } = await supabaseAdmin
            .from('appreciations')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', data.userId);

        if (countError) {
            console.error('Error checking appreciation count:', countError);
            return { success: false, error: 'Failed to check limit.' };
        }

        if (count !== null && count >= 50) {
            return { success: false, error: 'You cannot add more than 50 love notes.' };
        }

        const { data: appreciation, error } = await supabaseAdmin
            .from('appreciations')
            .insert({
                user_id: data.userId,
                content,
                rating,
                category: category || null,
                image_url: imageUrl || null,
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating appreciation:', error);
            return { success: false, error: 'Failed to save your love note. Please try again.' };
        }

        revalidatePath(`/love/${data.userId}`);

        return { success: true, appreciation };
    } catch (error) {
        console.error('Unexpected error creating appreciation:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Get all appreciations for a couple
 */
export async function getAppreciations(userId: string): Promise<AppreciationResult> {
    if (!userId?.trim()) {
        return { success: false, error: 'User ID is required' };
    }

    try {
        const { data: appreciations, error } = await supabaseAdmin
            .from('appreciations')
            .select('*')
            .eq('user_id', userId)
            .order('id', { ascending: false });

        if (error) {
            console.error('Error fetching appreciations:', error);
            return { success: false, error: 'Failed to load love notes.' };
        }

        return { success: true, appreciations: appreciations || [] };
    } catch (error) {
        console.error('Unexpected error fetching appreciations:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Update an existing appreciation
 */
export async function updateAppreciation(data: {
    id: string;
    userId: string;
    content?: string;
    rating?: number;
    category?: string;
}): Promise<AppreciationResult> {
    if (!data.id?.trim()) {
        return { success: false, error: 'Appreciation ID is required' };
    }

    // Construct updates object
    const updates: Partial<Appreciation> = {};

    // Partial validation could be done here if needed
    if (data.content !== undefined) updates.content = data.content.trim();
    if (data.rating !== undefined) updates.rating = data.rating;
    if (data.category !== undefined) updates.category = data.category;

    try {
        // Verify the user exists
        const { data: userExists, error: userCheckError } = await supabaseAdmin
            .from('users')
            .select('id')
            .eq('id', data.userId)
            .single();

        if (userCheckError || !userExists) {
            return { success: false, error: 'Invalid love link.' };
        }

        const { data: appreciation, error } = await supabaseAdmin
            .from('appreciations')
            .update(updates)
            .eq('id', data.id)
            .eq('user_id', data.userId) // Ensure user owns this appreciation
            .select()
            .single();

        if (error) {
            console.error('Error updating appreciation:', error);
            return { success: false, error: 'Failed to update love note.' };
        }

        revalidatePath(`/love/${data.userId}`);

        return { success: true, appreciation };
    } catch (error) {
        console.error('Unexpected error updating appreciation:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}

/**
 * Delete an appreciation
 */
export async function deleteAppreciation(data: {
    id: string;
    userId: string;
}): Promise<AppreciationResult> {
    if (!data.id?.trim()) {
        return { success: false, error: 'Appreciation ID is required' };
    }

    try {
        // Verify the user exists
        const { data: userExists, error: userCheckError } = await supabaseAdmin
            .from('users')
            .select('id')
            .eq('id', data.userId)
            .single();

        if (userCheckError || !userExists) {
            return { success: false, error: 'Invalid love link.' };
        }

        const { error } = await supabaseAdmin
            .from('appreciations')
            .delete()
            .eq('id', data.id)
            .eq('user_id', data.userId); // Ensure user owns this appreciation

        if (error) {
            console.error('Error deleting appreciation:', error);
            return { success: false, error: 'Failed to delete love note.' };
        }

        revalidatePath(`/love/${data.userId}`);

        return { success: true };
    } catch (error) {
        console.error('Unexpected error deleting appreciation:', error);
        return { success: false, error: 'An unexpected error occurred.' };
    }
}
