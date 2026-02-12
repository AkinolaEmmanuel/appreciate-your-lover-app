'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart, X, Sparkles, Check, Send } from 'lucide-react';
import { User } from '@/lib/supabase';
import { useReceiverStore } from '@/store/receiverStore';
import { useReturnMessages } from '@/hooks/useReturnMessages';
import { HeartRating } from '@/components/ui/HeartRating';

interface ReturnMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

export function ReturnMessageModal({ isOpen, onClose, user }: ReturnMessageModalProps) {
  const {
    returnMessageContent,
    returnMessageRating,
    returnMessageCategory,
    returnMessageImage,
    returnMessageImagePreview,
    returnMessageStatus,
    setReturnMessageDraft,
    setReturnMessageImage,
    setReturnMessageStatus,
    resetReturnMessage
  } = useReceiverStore();

  const { createReturnMessage, isCreating } = useReturnMessages(user.id);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Only JPEG, PNG, GIF, and WebP images are allowed');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File is too large. Maximum size is 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => setReturnMessageImage(file, ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setReturnMessageImage(null, null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async () => {
    if (!returnMessageContent.trim()) return;
    setReturnMessageStatus('idle');

    try {
      const result = await createReturnMessage({
        userId: user.id,
        content: returnMessageContent.trim(),
        rating: returnMessageRating,
        category: returnMessageCategory || undefined,
        image: returnMessageImage
      });

      if (result.success) {
        setReturnMessageStatus('success');
        setTimeout(() => {
          onClose();
          resetReturnMessage();
        }, 1500);
      } else {
        setReturnMessageStatus('error');
      }
    } catch {
      setReturnMessageStatus('error');
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-overlay"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="return-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="return-modal-header">
          <div className="return-modal-title-group">
            <Heart size={22} fill="#E91E63" color="#E91E63" />
            <h2 className="return-modal-title">Write a Love Note Back</h2>
          </div>
          <button onClick={onClose} className="btn-ghost return-modal-close">
            <X size={20} />
          </button>
        </div>

        <div className="return-modal-body">
          <p className="return-modal-subtitle">
            Tell <span className="text-rose">{user.sender_name}</span> something you appreciate about them 💕
          </p>

          <textarea
            value={returnMessageContent}
            onChange={(e) => setReturnMessageDraft({ content: e.target.value })}
            placeholder="I appreciate you because..."
            className="input return-modal-textarea"
            maxLength={1000}
          />

          <div style={{ marginBottom: '16px' }}>
             <HeartRating value={returnMessageRating} onChange={(r) => setReturnMessageDraft({ rating: r })} />
          </div>
          
           {/* Image Upload */}
            <div style={{ marginBottom: '16px' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleImageSelect}
                className="hidden-file-input"
                id="return-image-upload"
              />
               {!returnMessageImagePreview ? (
                <button 
                  className="btn-ghost" 
                  style={{fontSize: '13px', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '8px'}}
                  onClick={() => fileInputRef.current?.click()}
                >
                  📸 Add Photo
                </button>
              ) : (
                <div className="image-preview-wrapper" style={{ marginTop: '8px' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={returnMessageImagePreview} alt="Preview" className="image-preview" />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="image-remove-btn"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>

          {returnMessageStatus === 'success' ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="return-modal-success"
            >
              <Check size={20} />
              <span>Love note sent! 💌</span>
            </motion.div>
          ) : (
            <div className="return-modal-actions">
              <motion.button
                onClick={handleSend}
                disabled={!returnMessageContent.trim() || isCreating}
                className="hero-cta return-modal-send"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isCreating ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Sparkles size={18} />
                  </motion.div>
                ) : (
                  <Send size={18} />
                )}
                {isCreating ? 'Sending...' : 'Send Love Note'}
              </motion.button>
            </div>
          )}

          {returnMessageStatus === 'error' && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="form-error"
              style={{ marginTop: '12px' }}
            >
              Failed to send. Please try again.
            </motion.p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
