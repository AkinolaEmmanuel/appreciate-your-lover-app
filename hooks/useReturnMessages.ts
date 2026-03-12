'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getReturnMessages, createReturnMessage } from '@/app/actions/returnMessage';
import { uploadImage } from '@/app/actions/uploadImage';

export function useReturnMessages(userId: string) {
    const queryClient = useQueryClient();

    const { data: returnMessages = [], isLoading } = useQuery({
        queryKey: ['returnMessages', userId],
        queryFn: async () => {
            const res = await getReturnMessages(userId);
            return res.data || [];
        },
    });

    const createMutation = useMutation({
        mutationFn: async (data: { content: string; rating: number; category?: string; image?: File | null; userId: string }) => {
            let imageUrl: string | undefined;

            if (data.image) {
                const formData = new FormData();
                formData.append('file', data.image);
                formData.append('userId', data.userId);
                const uploadResult = await uploadImage(formData);
                if (uploadResult.success) {
                    imageUrl = uploadResult.data;
                } else {
                    return { success: false, error: uploadResult.error || 'Image upload failed. Please try again.' };
                }
            }

            return createReturnMessage({
                userId: data.userId,
                content: data.content,
                rating: data.rating,
                category: data.category,
                imageUrl,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['returnMessages', userId] });
        },
    });

    return {
        returnMessages,
        isLoading,
        createReturnMessage: createMutation.mutateAsync,
        isCreating: createMutation.isPending,
    };
}
