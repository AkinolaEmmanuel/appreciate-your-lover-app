'use server';

import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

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

    if (!data.content?.trim()) {
        return { success: false, error: 'Content is required' };
    }

    if (data.rating < 1 || data.rating > 10) {
        return { success: false, error: 'Rating must be between 1 and 10' };
    }

    try {
        const { data: appreciation, error } = await supabase
            .from('appreciations')
            .insert({
                user_id: data.userId,
                content: data.content.trim(),
                rating: data.rating,
                category: data.category || null,
                image_url: data.imageUrl || null,
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating appreciation:', error);
            return { success: false, error: 'Failed to save your love note. Please try again.' };
        }

        // Revalidate the love page to show new appreciation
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
        const { data: appreciations, error } = await supabase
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

    const updates: Partial<Appreciation> = {};

    if (data.content !== undefined) {
        updates.content = data.content.trim();
    }

    if (data.rating !== undefined) {
        if (data.rating < 1 || data.rating > 10) {
            return { success: false, error: 'Rating must be between 1 and 10' };
        }
        updates.rating = data.rating;
    }

    if (data.category !== undefined) {
        updates.category = data.category;
    }

    try {
        const { data: appreciation, error } = await supabase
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
        const { error } = await supabase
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
