import { create } from 'zustand';
import { sendLoveNotesNow, scheduleLoveNotes } from '@/app/actions/sendLoveNotes';

interface DashboardState {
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
    isSending: boolean;
    sendStatus: { type: 'success' | 'error'; message: string } | null;

    // Actions
    toggleAdding: (isOpen: boolean) => void;
    toggleIdeas: (isOpen: boolean) => void;

    setDraft: (draft: Partial<{ content: string; rating: number; category: string }>) => void;
    setDraftImage: (file: File | null, preview: string | null) => void;
    resetDraft: () => void;

    sendLoveNotes: (userId: string, mode: 'now' | 'schedule', loverEmail: string, loverName: string, sendAt?: string) => Promise<void>;
    clearSendStatus: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
    isAddingOpen: false,
    isIdeasOpen: false,

    draftContent: '',
    draftRating: 5,
    draftCategory: '',
    draftImage: null,
    draftImagePreview: null,

    isSending: false,
    sendStatus: null,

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

    sendLoveNotes: async (userId, mode, loverEmail, loverName, sendAt = '') => {
        set({ isSending: true, sendStatus: null });

        try {
            const result = mode === 'now'
                ? await sendLoveNotesNow(userId)
                : await scheduleLoveNotes(userId, sendAt);

            if (result.success) {
                let message = `Love notes sent to ${loverEmail}! 💕`;
                if (mode === 'schedule') {
                    const when = new Date(sendAt).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' });
                    message = `Scheduled for ${when}! ${loverName} will receive them then 💝`;
                }

                set({
                    sendStatus: {
                        type: 'success',
                        message: message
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
