'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAppreciations, createAppreciation, deleteAppreciation, Appreciation } from '@/app/actions/appreciations';
import { uploadImage } from '@/app/actions/uploadImage';
import { encryptContent, decryptContent } from '@/lib/encryption';

export function useAppreciations(userId: string, initialData: Appreciation[] = [], encryptionKey: string | null) {
    const queryClient = useQueryClient();

    // Helper to decrypt a list of appreciations
    const decryptAppreciations = async (apps: Appreciation[], key: string): Promise<Appreciation[]> => {
        if (!key) return apps;
        return await Promise.all(apps.map(async (app) => {
            try {
                // Check if content looks encrypted (simple heuristic or just try)
                if (app.content.includes(':')) {
                    const decrypted = await decryptContent(app.content, key);
                    return { ...app, content: decrypted };
                }
                return app;
            } catch {
                return app;
            }
        }));
    };

    const { data: appreciations = [] } = useQuery({
        queryKey: ['appreciations', userId, encryptionKey], // Key dependence
        queryFn: async () => {
            const res = await getAppreciations(userId);
            const rawApps = res.appreciations || [];
            if (encryptionKey) {
                return await decryptAppreciations(rawApps, encryptionKey);
            }
            return rawApps;
        },
        initialData: initialData, // We assume initialData is ALREADY decrypted by the parent component if possible, or we let the effect handle it?
        // Actually, mixing encrypted initialData with decrypted query data is tricky.
        // Best practice: The Parent decrypts initialData passed here.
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

            let contentToSend = data.content;

            // Encrypt if key is present
            if (encryptionKey) {
                contentToSend = await encryptContent(data.content, encryptionKey);
            }

            return createAppreciation({
                userId: data.userId,
                content: contentToSend,
                rating: data.rating,
                category: data.category,
                imageUrl,
            });
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['appreciations', userId] });
        },
    });

    const removeMutation = useMutation({
        mutationFn: async (id: string) => deleteAppreciation({ id, userId }),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ['appreciations', userId] });
            const previousAppreciations = queryClient.getQueryData<Appreciation[]>(['appreciations', userId, encryptionKey]);

            if (previousAppreciations) {
                queryClient.setQueryData<Appreciation[]>(['appreciations', userId, encryptionKey],
                    previousAppreciations.filter((a) => a.id !== id)
                );
            }

            return { previousAppreciations };
        },
        onError: (err, newTodo, context) => {
            queryClient.setQueryData(['appreciations', userId, encryptionKey], context?.previousAppreciations);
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
