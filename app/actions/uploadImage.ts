'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { nanoid } from 'nanoid';
import { ActionResult } from '@/lib/types';
import { canAddNotes, canReply, getAccess } from '@/lib/access';

const EXTENSIONS: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
};

/**
 * Upload an image to Supabase Storage and return the public URL.
 * Images are stored in a 'love-images' bucket under the user's ID.
 */
export async function uploadImage(formData: FormData): Promise<ActionResult<string>> {
    try {
        const file = formData.get('file') as File | null;
        const userId = formData.get('userId') as string | null;

        if (!file) {
            return { success: false, error: 'No file provided' };
        }

        if (!userId) {
            return { success: false, error: 'User ID is required' };
        }

        const access = await getAccess(userId);
        if (!access || !(canAddNotes(access) || canReply(access))) {
            return { success: false, error: 'You do not have access to upload here. Please sign in again.' };
        }

        // Validate file type
        const extension = EXTENSIONS[file.type];
        if (!extension) {
            return { success: false, error: 'Only JPEG, PNG, GIF, and WebP images are allowed' };
        }

        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            return { success: false, error: 'File is too large. Maximum size is 5MB.' };
        }

        // Generate a unique filename
        const fileName = `${userId}/${nanoid()}.${extension}`;

        // Convert File to ArrayBuffer then to Uint8Array for Supabase
        const arrayBuffer = await file.arrayBuffer();
        const fileBuffer = new Uint8Array(arrayBuffer);

        // Upload to Supabase Storage
        const { error: uploadError } = await supabaseAdmin.storage
            .from('love-images')
            .upload(fileName, fileBuffer, {
                contentType: file.type,
                upsert: false,
            });

        if (uploadError) {
            console.error('Upload error:', JSON.stringify(uploadError, null, 2));
            return { success: false, error: `Failed to upload image: ${uploadError.message || 'Unknown error'}` };
        }

        // Get the public URL
        const { data: publicUrlData } = supabaseAdmin.storage
            .from('love-images')
            .getPublicUrl(fileName);

        if (!publicUrlData?.publicUrl) {
            console.error('Failed to get public URL for:', fileName);
            return { success: false, error: 'Failed to get image URL.' };
        }

        return { success: true, data: publicUrlData.publicUrl };
    } catch (error) {
        console.error('Unexpected error uploading image:', error);
        return { success: false, error: 'An unexpected error occurred while uploading.' };
    }
}
