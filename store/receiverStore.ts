import { create } from 'zustand';

type Stage = 'envelope' | 'opening' | 'reveal' | 'complete';

interface ReceiverState {
    stage: Stage;
    currentIndex: number;
    showConfetti: boolean;
    showReturnModal: boolean;

    // Return Message State
    returnMessageContent: string;
    returnMessageRating: number;
    returnMessageCategory: string;
    returnMessageImage: File | null;
    returnMessageImagePreview: string | null;
    returnMessageStatus: 'idle' | 'success' | 'error';
    isSendingReturnMessage: boolean;

    setStage: (stage: Stage) => void;
    setCurrentIndex: (index: number | ((prev: number) => number)) => void;
    setShowConfetti: (show: boolean) => void;
    setShowReturnModal: (show: boolean) => void;

    setReturnMessageDraft: (draft: Partial<{ content: string; rating: number; category: string; image: File | null; imagePreview: string | null }>) => void;
    setReturnMessageImage: (file: File | null, preview: string | null) => void;
    setReturnMessageStatus: (status: 'idle' | 'success' | 'error') => void;
    setIsSendingReturnMessage: (sending: boolean) => void;
    resetReturnMessage: () => void;

    resetReceiverState: () => void;
}

export const useReceiverStore = create<ReceiverState>((set) => ({
    stage: 'envelope',
    currentIndex: 0,
    showConfetti: false,
    showReturnModal: false,

    returnMessageContent: '',
    returnMessageRating: 5,
    returnMessageCategory: '',
    returnMessageImage: null,
    returnMessageImagePreview: null,
    returnMessageStatus: 'idle',
    isSendingReturnMessage: false,

    setStage: (stage) => set({ stage }),
    setCurrentIndex: (index) => set((state) => ({
        currentIndex: typeof index === 'function' ? index(state.currentIndex) : index
    })),
    setShowConfetti: (show) => set({ showConfetti: show }),
    setShowReturnModal: (show) => set({ showReturnModal: show }),

    setReturnMessageDraft: (draft) => set((state) => ({
        returnMessageContent: draft.content !== undefined ? draft.content : state.returnMessageContent,
        returnMessageRating: draft.rating !== undefined ? draft.rating : state.returnMessageRating,
        returnMessageCategory: draft.category !== undefined ? draft.category : state.returnMessageCategory,
    })),
    setReturnMessageImage: (file, preview) => set({ returnMessageImage: file, returnMessageImagePreview: preview }),
    setReturnMessageStatus: (status) => set({ returnMessageStatus: status }),
    setIsSendingReturnMessage: (sending) => set({ isSendingReturnMessage: sending }),
    resetReturnMessage: () => set({
        returnMessageContent: '',
        returnMessageRating: 5,
        returnMessageCategory: '',
        returnMessageImage: null,
        returnMessageImagePreview: null,
        returnMessageStatus: 'idle',
        isSendingReturnMessage: false,
    }),

    resetReceiverState: () => set({ stage: 'envelope', currentIndex: 0, showConfetti: false, showReturnModal: false }),
}));
