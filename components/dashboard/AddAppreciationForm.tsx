'use client';

import { motion } from 'framer-motion';
import { Sparkles, Plus, X, ImagePlus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useDashboardStore } from '@/store/dashboardStore';
import { HeartRating } from '@/components/ui/HeartRating';
import { useImageUpload } from '@/hooks/useImageUpload';
import { ActionResult } from '@/lib/types';

interface AddAppreciationFormProps {
  userId: string;
  onAdd: (data: { content: string; rating: number; image?: File | null; userId: string }) => Promise<ActionResult>;
  isSubmitting: boolean;
}

export function AddAppreciationForm({ userId, onAdd, isSubmitting }: AddAppreciationFormProps) {
  const {
    isAddingOpen,
    draftContent,
    draftRating,
    draftImage,
    draftImagePreview,
    toggleAdding,
    setDraft,
    setDraftImage,
    resetDraft
  } = useDashboardStore();

  const { fileInputRef, handleImageSelect, clearImage } = useImageUpload();

  const onImageSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleImageSelect(e, (file, preview) => {
      setDraftImage(file, preview);
    });
  };

  const onRemoveImage = () => {
    clearImage(() => setDraftImage(null, null));
  };

  const handleSave = async () => {
    if (!draftContent.trim()) {
      toast.error("Please write something first.");
      return;
    }

    try {
        const result = await onAdd({
            userId,
            content: draftContent,
            rating: draftRating,
            image: draftImage
        });
        
        if (result?.success) {
          resetDraft();
          toast.success('Love note saved! 💖');
        } else {
          toast.error(result?.error || "Failed to add appreciation.");
        }
    } catch (error) {
        console.error("Failed to add appreciation", error);
        toast.error("An unexpected error occurred.");
    }
  };

  if (!isAddingOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="w-full"
    >
      <div className="bg-[#0e0e0e] border border-white/10 rounded-3xl p-8 shadow-3xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-12 bg-rose-500/5 blur-[80px] rounded-full pointer-events-none" />

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-rose-500/10 rounded-lg">
                <Plus size={18} className="text-rose-500" />
             </div>
             <h3 className="text-xl font-black text-white tracking-tight">New Appreciation</h3>
          </div>
          <button 
            onClick={() => toggleAdding(false)} 
            className="p-2 hover:bg-white/5 rounded-full text-white/30 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-8">
          {/* Text Area */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-1">The Message</label>
            <textarea
              value={draftContent}
              onChange={(e) => setDraft({ content: e.target.value })}
              placeholder="I appreciate you because..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-white text-lg placeholder:text-white/20 focus:outline-none focus:border-rose-500 transition-all min-h-[160px] resize-none font-medium leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Rating */}
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-1 flex items-center gap-2">
                Intensity Level <Heart size={10} fill="#E91E63" className="text-[#E91E63]" />
              </label>
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 inline-block">
                <HeartRating value={draftRating} onChange={(r) => setDraft({ rating: r })} />
              </div>
            </div>

            {/* Image Upload */}
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-1">Photo Memory (Optional)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={onImageSelected}
                className="hidden"
                id="image-upload"
              />
              
              {!draftImagePreview ? (
                <label 
                  htmlFor="image-upload" 
                  className="w-full flex items-center justify-center gap-3 p-4 bg-white/5 border border-dashed border-white/10 rounded-2xl text-white/40 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer group/btn"
                >
                  <ImagePlus size={20} className="group-hover/btn:scale-110 transition-transform" />
                  <span className="text-sm font-bold uppercase tracking-widest leading-none">Add a memory</span>
                </label>
              ) : (
                <div className="relative rounded-2xl border border-white/10 overflow-hidden aspect-video">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={draftImagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                      <button
                        type="button"
                        onClick={onRemoveImage}
                        className="w-full flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all backdrop-blur-md"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
            <motion.button
              onClick={handleSave}
              disabled={!draftContent.trim() || isSubmitting}
              className="flex-1 w-full bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all transform hover:scale-[1.01] active:scale-[0.99] shadow-xl shadow-rose-900/20 uppercase tracking-widest text-sm"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              {isSubmitting ? <Sparkles size={20} className="animate-spin text-white/50" /> : <Check size={20} />}
              {isSubmitting ? 'SAVING MEMORY...' : 'SAVE TO LEDGER'}
            </motion.button>
            
            <button 
              onClick={() => toggleAdding(false)} 
              className="px-10 py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-white font-black text-xs uppercase tracking-widest transition-all w-full sm:w-auto"
            >
              Discard Draft
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
