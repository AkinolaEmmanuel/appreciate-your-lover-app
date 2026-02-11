'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Send, ChevronDown, ExternalLink, X, Sparkles, Check } from 'lucide-react';
import { User } from '@/lib/supabase';
import { Appreciation } from '@/app/actions/appreciations';
import { CATEGORY_INFO, Category } from '@/data/catalogue';
import { createReturnMessage } from '@/app/actions/returnMessage';
import { uploadImage } from '@/app/actions/uploadImage';
import { useReceiverStore } from '@/store/receiverStore';

interface ReceiverViewProps {
  user: User;
  appreciations: Appreciation[];
}

// Confetti component
function Confetti() {
  const [pieces, setPieces] = useState<Array<{
    id: number;
    left: string;
    delay: number;
    color: string;
    size: number;
  }>>([]);

  useEffect(() => {
    const generated = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: Math.random() * 2,
      color: ['#E91E63', '#FF4081', '#FF80AB', '#FFD700', '#FF6B6B'][Math.floor(Math.random() * 5)],
      size: 8 + Math.random() * 8,
    }));
    setPieces(generated);
  }, []);

  if (pieces.length === 0) return null;

  return (
    <div className="confetti-container">
      {pieces.map((c) => (
        <motion.div
          key={c.id}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: '100vh', opacity: 0, rotate: 720 }}
          transition={{ duration: 3 + Math.random() * 2, delay: c.delay, ease: 'linear' }}
          style={{
            position: 'absolute',
            left: c.left,
            width: c.size,
            height: c.size,
            background: c.color,
            borderRadius: '2px',
          }}
        />
      ))}
    </div>
  );
}

// Heart Rating Component
function HeartRating({
  value,
  onChange,
  max = 10
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
}) {
  return (
    <div className="heart-rating-row">
      {Array.from({ length: max }, (_, i) => (
        <motion.button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          whileHover={{ scale: 1.25 }}
          whileTap={{ scale: 0.9 }}
          className="heart-button"
        >
          <Heart
            size={22}
            fill={i < value ? '#E91E63' : 'transparent'}
            color={i < value ? '#E91E63' : '#333333'}
          />
        </motion.button>
      ))}
    </div>
  );
}

// Return Message Modal
function ReturnMessageModal({
  isOpen,
  onClose,
  user,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}) {
  const {
    returnMessageContent,
    returnMessageRating,
    returnMessageCategory,
    returnMessageImage,
    returnMessageImagePreview,
    returnMessageStatus,
    isSendingReturnMessage,
    setReturnMessageDraft,
    setReturnMessageImage,
    setReturnMessageStatus,
    setIsSendingReturnMessage,
    resetReturnMessage
  } = useReceiverStore();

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
    setIsSendingReturnMessage(true);
    setReturnMessageStatus('idle');

    try {
      let imageUrl: string | undefined;

      if (returnMessageImage) {
        const formData = new FormData();
        formData.append('file', returnMessageImage);
        formData.append('userId', user.id);
        const uploadResult = await uploadImage(formData);
        if (uploadResult.success && uploadResult.url) {
          imageUrl = uploadResult.url;
        }
      }

      const result = await createReturnMessage({
        userId: user.id,
        content: returnMessageContent.trim(),
        rating: returnMessageRating,
        category: returnMessageCategory || undefined,
        imageUrl,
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
    } finally {
      setIsSendingReturnMessage(false);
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
                disabled={!returnMessageContent.trim() || isSendingReturnMessage}
                className="hero-cta return-modal-send"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isSendingReturnMessage ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Sparkles size={18} />
                  </motion.div>
                ) : (
                  <Send size={18} />
                )}
                {isSendingReturnMessage ? 'Sending...' : 'Send Love Note'}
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

export function ReceiverView({ user, appreciations }: ReceiverViewProps) {
  const {
    stage,
    currentIndex,
    showConfetti,
    showReturnModal,
    setStage,
    setCurrentIndex,
    setShowConfetti,
    setShowReturnModal,
    resetReceiverState
  } = useReceiverStore();

  const totalRating = appreciations.reduce((sum, a) => sum + (a.rating || 0), 0);
  const avgRating = appreciations.length > 0 ? (totalRating / appreciations.length).toFixed(1) : '0';

  useEffect(() => {
    // Reset on mount/unmount to ensure fresh state
    resetReceiverState();
    return () => resetReceiverState();
  }, [resetReceiverState]);

  useEffect(() => {
    if (stage === 'reveal' && currentIndex < appreciations.length) {
      const timer = setTimeout(() => {
        setCurrentIndex((i) => i + 1);
      }, 2500);
      return () => clearTimeout(timer);
    } else if (stage === 'reveal' && currentIndex >= appreciations.length) {
      setTimeout(() => {
        setStage('complete');
        setShowConfetti(true);
      }, 1000);
    }
  }, [stage, currentIndex, appreciations.length, setCurrentIndex, setStage, setShowConfetti]);

  const handleOpenEnvelope = () => {
    setStage('opening');
    setTimeout(() => setStage('reveal'), 1500);
  };

  const handleSkipToEnd = () => {
    setCurrentIndex(appreciations.length);
    setStage('complete');
    setShowConfetti(true);
  };

  return (
    <div className="receiver-page">
      {showConfetti && <Confetti />}

      <AnimatePresence mode="wait">
        {/* ── ENVELOPE STAGE ── */}
        {stage === 'envelope' && (
          <motion.div
            key="envelope"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="receiver-centered"
          >
            <div className="envelope-content">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="envelope-greeting"
              >
                Hey {user.lover_name}! 💕
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="envelope-title"
              >
                You have a love letter from{' '}
                <span className="text-rose">{user.sender_name}</span>
              </motion.h1>

              {/* Envelope */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="envelope-box"
                onClick={handleOpenEnvelope}
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="envelope-body" />
                <div className="envelope-flap-shape" />
                <motion.div
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="envelope-seal"
                >
                  <Heart size={44} fill="white" color="white" />
                </motion.div>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="envelope-hint"
              >
                Tap the envelope to open 💌
              </motion.p>
            </div>
          </motion.div>
        )}

        {/* ── OPENING STAGE ── */}
        {stage === 'opening' && (
          <motion.div
            key="opening"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="receiver-centered"
          >
            <motion.div
              animate={{
                rotateY: [0, 180],
                scale: [1, 1.3, 0.8],
              }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
            >
              <Heart size={90} fill="#E91E63" color="#E91E63" />
            </motion.div>
          </motion.div>
        )}

        {/* ── REVEAL STAGE ── */}
        {stage === 'reveal' && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="reveal-stage"
          >
            <p className="reveal-counter">
              {currentIndex + 1} of {appreciations.length}
            </p>

            <AnimatePresence mode="wait">
              {currentIndex < appreciations.length && (
                <motion.div
                  key={appreciations[currentIndex].id}
                  initial={{ opacity: 0, y: 50, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -50, scale: 0.92 }}
                  className="reveal-card"
                >
                  {appreciations[currentIndex].image_url && (
                    <div className="reveal-card-image-wrapper">
                      <img
                        src={appreciations[currentIndex].image_url!}
                        alt="Love note"
                        className="reveal-card-image"
                      />
                    </div>
                  )}
                  <p className="reveal-card-text">{appreciations[currentIndex].content}</p>
                  <div className="reveal-card-hearts">
                    {Array.from({ length: appreciations[currentIndex].rating || 0 }, (_, i) => (
                      <Heart key={i} size={18} fill="#E91E63" color="#E91E63" />
                    ))}
                  </div>
                  {appreciations[currentIndex].category && (
                    <span className="badge">
                      {CATEGORY_INFO[appreciations[currentIndex].category as Category]?.emoji}{' '}
                      {CATEGORY_INFO[appreciations[currentIndex].category as Category]?.label}
                    </span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <button onClick={handleSkipToEnd} className="btn-ghost reveal-skip">
              Skip to end
              <ChevronDown size={16} />
            </button>
          </motion.div>
        )}

        {/* ── COMPLETE STAGE ── */}
        {stage === 'complete' && (
          <motion.div
            key="complete"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="receiver-centered"
          >
            <div className="complete-content">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              >
                <Heart size={72} fill="#E91E63" color="#E91E63" className="complete-heart" />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="complete-title"
              >
                I Love You! 💕
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="complete-subtitle"
              >
                {user.sender_name} shared {appreciations.length} things they appreciate about you
              </motion.p>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="complete-stats"
              >
                <div className="complete-stat">
                  <p className="complete-stat-number stat-rose">{appreciations.length}</p>
                  <p className="complete-stat-label">Love Notes</p>
                </div>
                <div className="stat-divider" />
                <div className="complete-stat">
                  <p className="complete-stat-number stat-pink">{avgRating}/10</p>
                  <p className="complete-stat-label">Avg Rating</p>
                </div>
                <div className="stat-divider" />
                <div className="complete-stat">
                  <p className="complete-stat-number stat-gold">{totalRating}</p>
                  <p className="complete-stat-label">Total Hearts</p>
                </div>
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="complete-actions"
              >
                <motion.button
                  className="hero-cta complete-cta"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowReturnModal(true)}
                >
                  <Send size={18} />
                  Send a Return Message
                </motion.button>

                <motion.a
                  href="/"
                  className="btn-secondary complete-secondary"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <ExternalLink size={18} />
                  Create Your Own Love Notes
                </motion.a>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.0 }}
                className="complete-footer-text"
              >
                ✨ Keep the love going year-round!
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Return Message Modal */}
      <AnimatePresence>
        {showReturnModal && (
          <ReturnMessageModal
            isOpen={showReturnModal}
            onClose={() => setShowReturnModal(false)}
            user={user}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
