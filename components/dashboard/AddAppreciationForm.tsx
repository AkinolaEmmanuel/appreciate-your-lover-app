'use client';

import { motion } from 'framer-motion';
import { Sparkles, Plus, X, ImagePlus, Trash2, Heart, Check } from 'lucide-react';
import { toast } from 'sonner';
import { useDashboardStore } from '@/store/dashboardStore';
import { HeartRating } from '@/components/ui/HeartRating';
import { useImageUpload } from '@/hooks/useImageUpload';
import { ActionResult } from '@/lib/types';
import { NOTE_MAX_LENGTH } from '@/lib/schemas';

interface AddAppreciationFormProps {
  userId: string;
  onAdd: (data: { content: string; rating: number; category?: string; image?: File | null; userId: string }) => Promise<ActionResult>;
  isSubmitting: boolean;
  /** Shows a close button when provided. */
  onClose?: () => void;
  primaryColor?: string;
  icon?: React.ReactNode;
}

export function AddAppreciationForm({ 
  userId, 
  onAdd, 
  isSubmitting, 
  onClose,
  primaryColor = '#E91E63',
  icon
}: AddAppreciationFormProps) {
  const {
    draftContent,
    draftRating,
    draftCategory,
    draftImage,
    draftImagePreview,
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
            category: draftCategory || undefined,
            image: draftImage
        });
        
        if (result?.success) {
          resetDraft();
          toast.success('Note saved! 💖');
        } else {
          toast.error(result?.error || "Failed to add appreciation.");
        }
    } catch (error) {
        console.error("Failed to add appreciation", error);
        toast.error("An unexpected error occurred.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="w-full"
    >
      <div className="bg-[#0e0e0e] border border-white/10 rounded-3xl p-8 shadow-3xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-12 blur-[80px] rounded-full pointer-events-none" style={{ backgroundColor: `${primaryColor}1a` }} />

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded-lg" style={{ backgroundColor: `${primaryColor}1a` }}>
                {icon || <Plus size={18} style={{ color: primaryColor }} />}
             </div>
             <h3 className="text-xl font-bold text-white tracking-tight">New Note</h3>
          </div>
          {onClose && (
            <button 
              onClick={onClose} 
              aria-label="Close"
              className="p-2 hover:bg-white/5 rounded-full text-white/30 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div className="space-y-8">
          {/* Text Area */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">The Message</label>
            <textarea
              value={draftContent}
              onChange={(e) => setDraft({ content: e.target.value })}
              maxLength={NOTE_MAX_LENGTH}
              aria-label="Your message"
              placeholder="I appreciate you because..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-white text-lg placeholder:text-white/20 focus:outline-none transition-all min-h-[160px] resize-none font-medium leading-relaxed italic"
              style={{ caretColor: primaryColor }}
              onFocus={(e) => e.currentTarget.style.borderColor = primaryColor}
              onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
            <p className="text-xs text-white/40 text-right">{draftContent.length}/{NOTE_MAX_LENGTH}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Rating */}
            <div className="space-y-4">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1 flex items-center gap-2">
                Level {icon || <Heart size={10} fill={primaryColor} style={{ color: primaryColor }} />}
              </label>
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 inline-block">
                <HeartRating 
                    value={draftRating} 
                    onChange={(r) => setDraft({ rating: r })} 
                    activeColor={primaryColor}
                    icon={icon}
                />
              </div>
            </div>

            {/* Image Upload */}
            <div className="space-y-4">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">Photo Memory (Optional)</label>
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
                        className="w-full flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all backdrop-blur-md"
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
              className="flex-1 w-full disabled:opacity-50 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all transform hover:scale-[1.01] active:scale-[0.99] shadow-xl uppercase tracking-widest text-sm"
              style={{ 
                  backgroundColor: primaryColor,
                  boxShadow: `0 10px 30px ${primaryColor}4d`
              }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              {isSubmitting ? <Sparkles size={20} className="animate-spin text-white/50" /> : <Check size={20} />}
              {isSubmitting ? 'SAVING...' : 'SAVE NOTE'}
            </motion.button>
            
            {onClose && (<button 
              onClick={onClose} 
              className="px-10 py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-white font-bold text-xs uppercase tracking-widest transition-all w-full sm:w-auto"
            >
              Discard Draft
            </button>)}
          </div>
        </div>
      </div>

    </motion.div>
  );
}
