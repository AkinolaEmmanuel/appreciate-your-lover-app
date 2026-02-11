import { create } from 'zustand';
import { Appreciation, createAppreciation, deleteAppreciation } from '@/app/actions/appreciations';
import { uploadImage } from '@/app/actions/uploadImage';
import { sendLoveNotesNow, scheduleLoveNotes } from '@/app/actions/sendLoveNotes';
import { getReturnMessages } from '@/app/actions/returnMessage';

interface DashboardState {
    appreciations: Appreciation[];
    returnMessages: Appreciation[];

    // UI State
    isAddingOpen: boolean;
    isIdeasOpen: boolean;

    // Form State
    draftContent: string;
    draftRating: number;
    draftCategory: string;
    draftImage: File | null;
    draftImagePreview: string | null;

    // Async Status
    isSaving: boolean;
    isUploading: boolean;
    isSending: boolean;
    sendStatus: { type: 'success' | 'error'; message: string } | null;
    loadingReturnMessages: boolean;

    // Actions
    setAppreciations: (apps: Appreciation[]) => void;
    toggleAdding: (isOpen: boolean) => void;
    toggleIdeas: (isOpen: boolean) => void;

    setDraft: (draft: Partial<{ content: string; rating: number; category: string }>) => void;
    setDraftImage: (file: File | null, preview: string | null) => void;
    resetDraft: () => void;

    addAppreciation: (userId: string) => Promise<void>;
    removeAppreciation: (id: string, userId: string) => Promise<void>;
    fetchReturnMessages: (userId: string) => Promise<void>;
    sendLoveNotes: (userId: string, mode: 'now' | 'valentine', loverEmail: string, loverName: string) => Promise<void>;
    clearSendStatus: () => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
    appreciations: [],
    returnMessages: [],

    isAddingOpen: false,
    isIdeasOpen: false,

    draftContent: '',
    draftRating: 5,
    draftCategory: '',
    draftImage: null,
    draftImagePreview: null,

    isSaving: false,
    isUploading: false,
    isSending: false,
    sendStatus: null,
    loadingReturnMessages: true,

    setAppreciations: (apps) => set({ appreciations: apps }),
    toggleAdding: (isOpen) => set({ isAddingOpen: isOpen }),
    toggleIdeas: (isOpen) => set({ isIdeasOpen: isOpen }),

    setDraft: (draft) => set((state) => ({
        draftContent: draft.content !== undefined ? draft.content : state.draftContent,
        draftRating: draft.rating !== undefined ? draft.rating : state.draftRating,
        draftCategory: draft.category !== undefined ? draft.category : state.draftCategory,
    })),

    setDraftImage: (file, preview) => set({ draftImage: file, draftImagePreview: preview }),

    resetDraft: () => set({
        draftContent: '',
        draftRating: 5,
        draftCategory: '',
        draftImage: null,
        draftImagePreview: null,
        isAddingOpen: false
    }),

    addAppreciation: async (userId) => {
        const state = get();
        if (!state.draftContent.trim()) return;

        set({ isSaving: true });

        try {
            let imageUrl: string | undefined;

            if (state.draftImage) {
                set({ isUploading: true });
                const formData = new FormData();
                formData.append('file', state.draftImage);
                formData.append('userId', userId);
                const uploadResult = await uploadImage(formData);
                set({ isUploading: false });

                if (uploadResult.success && uploadResult.url) {
                    imageUrl = uploadResult.url;
                }
            }

            const result = await createAppreciation({
                userId,
                content: state.draftContent.trim(),
                rating: state.draftRating,
                category: state.draftCategory || undefined,
                imageUrl,
            });

            if (result.success && result.appreciation) {
                set((prev) => ({
                    appreciations: [result.appreciation!, ...prev.appreciations]
                }));
                get().resetDraft();
            }
        } catch (error) {
            console.error('Error adding appreciation:', error);
        } finally {
            set({ isSaving: false, isUploading: false });
        }
    },

    removeAppreciation: async (id, userId) => {
        // Optimistic update
        set((state) => ({
            appreciations: state.appreciations.filter(a => a.id !== id)
        }));
        await deleteAppreciation({ id, userId });
    },

    fetchReturnMessages: async (userId) => {
        const result = await getReturnMessages(userId);
        if (result.success) {
            set({ returnMessages: result.messages || [] }); // Fix: ensure array if undefined
        }
        set({ loadingReturnMessages: false });
    },

    sendLoveNotes: async (userId, mode, loverEmail, loverName) => {
        set({ isSending: true, sendStatus: null });

        try {
            const result = mode === 'now'
                ? await sendLoveNotesNow(userId)
                : await scheduleLoveNotes(userId);

            if (result.success) {
                set({
                    sendStatus: {
                        type: 'success',
                        message: mode === 'now'
                            ? `Love notes sent to ${loverEmail}! 💕`
                            : `Scheduled for Valentine's Day! ${loverName} will receive them on Feb 14th 💝`
                    }
                });
            } else {
                set({
                    sendStatus: { type: 'error', message: result.error || 'Something went wrong.' }
                });
            }
        } catch {
            set({
                sendStatus: { type: 'error', message: 'Failed to send. Please try again.' }
            });
        } finally {
            set({ isSending: false });
        }
    },

    clearSendStatus: () => set({ sendStatus: null }),
}));
