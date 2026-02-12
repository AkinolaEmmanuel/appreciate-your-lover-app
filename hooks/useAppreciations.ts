'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAppreciations, createAppreciation, deleteAppreciation, Appreciation } from '@/app/actions/appreciations';
import { uploadImage } from '@/app/actions/uploadImage';

export function useAppreciations(userId: string, initialData?: Appreciation[]) {
    const queryClient = useQueryClient();

    const { data: appreciations = [] } = useQuery({
        queryKey: ['appreciations', userId],
        queryFn: async () => {
            const res = await getAppreciations(userId);
            return res.appreciations || [];
        },
        initialData,
    });

    const addMutation = useMutation({
        mutationFn: async (data: { content: string; rating: number; category?: string; image?: File | null; userId: string }) => {
            let imageUrl: string | undefined;

            if (data.image) {
                const formData = new FormData();
                formData.append('file', data.image);
                formData.append('userId', data.userId);
                const uploadResult = await uploadImage(formData);
                if (uploadResult.success) imageUrl = uploadResult.url;
            }

            return createAppreciation({
                userId: data.userId,
                content: data.content,
                rating: data.rating,
                category: data.category,
                imageUrl,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appreciations', userId] });
        },
    });

    const removeMutation = useMutation({
        mutationFn: async (id: string) => deleteAppreciation({ id, userId }),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ['appreciations', userId] });
            const previousAppreciations = queryClient.getQueryData<Appreciation[]>(['appreciations', userId]);

            if (previousAppreciations) {
                queryClient.setQueryData<Appreciation[]>(['appreciations', userId],
                    previousAppreciations.filter((a) => a.id !== id)
                );
            }

            return { previousAppreciations };
        },
        onError: (err, newTodo, context) => {
            queryClient.setQueryData(['appreciations', userId], context?.previousAppreciations);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['appreciations', userId] });
        },
    });

    return {
        appreciations,
        addAppreciation: addMutation.mutateAsync,
        removeAppreciation: removeMutation.mutateAsync,
        isAdding: addMutation.isPending,
        isremoving: removeMutation.isPending,
    };
}
