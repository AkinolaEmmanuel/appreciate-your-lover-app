'use client';

import { motion } from 'framer-motion';
import { Sparkles, Plus, X, ImagePlus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useDashboardStore } from '@/store/dashboardStore';
import { HeartRating } from '@/components/ui/HeartRating';
import { useImageUpload } from '@/hooks/useImageUpload';
import { AppreciationResult } from '@/app/actions/appreciations';

interface AddAppreciationFormProps {
  userId: string;
  onAdd: (data: { content: string; rating: number; image?: File | null; userId: string }) => Promise<AppreciationResult>;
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
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="add-form-wrapper"
    >
      <div className="add-form-card">
        <div className="add-form-top">
          <h3 className="add-form-title">New Appreciation</h3>
          <button onClick={() => toggleAdding(false)} className="btn-ghost add-form-close">
            <X size={18} />
          </button>
        </div>

        <textarea
          value={draftContent}
          onChange={(e) => setDraft({ content: e.target.value })}
          placeholder="I appreciate you because..."
          className="input add-form-textarea"
        />

        <div className="add-form-rating">
          <label className="label">How much do you love this? 💕</label>
          <HeartRating value={draftRating} onChange={(r) => setDraft({ rating: r })} />
        </div>

        {/* Image Upload */}
        <div className="add-form-image">
          <label className="label">Add a photo (optional) 📸</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            onChange={onImageSelected}
            className="hidden-file-input"
            id="image-upload"
          />
          {!draftImagePreview ? (
            <label htmlFor="image-upload" className="image-upload-trigger">
              <ImagePlus size={22} />
              <span>Choose an image</span>
            </label>
          ) : (
            <div className="image-preview-wrapper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={draftImagePreview} alt="Preview" className="image-preview" />
              <button
                type="button"
                onClick={onRemoveImage}
                className="image-remove-btn"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="add-form-actions">
          <motion.button
            onClick={handleSave}
            disabled={!draftContent.trim() || isSubmitting}
            className="hero-cta"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isSubmitting ? <Sparkles size={18} className="animate-spin" /> : <Plus size={18} />}
            {isSubmitting ? 'Saving...' : 'Save'}
          </motion.button>
          <button onClick={() => toggleAdding(false)} className="btn-ghost">
            Cancel
          </button>
        </div>
      </div>
    </motion.div>
  );
}
