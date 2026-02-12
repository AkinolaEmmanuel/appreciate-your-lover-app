'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Send, ChevronDown, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { User } from '@/lib/supabase';
import { Appreciation } from '@/app/actions/appreciations';
import { CATEGORY_INFO, Category } from '@/data/catalogue';
import { useReceiverStore } from '@/store/receiverStore';
import { Confetti } from '@/components/ui/Confetti';
import { ReturnMessageModal } from '@/components/modals/ReturnMessageModal';

import { calculateStats } from '@/lib/utils';

interface ReceiverViewProps {
  user: User;
  appreciations: Appreciation[];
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

  const { totalRating, avgRating } = calculateStats(appreciations);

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
                      {/* eslint-disable-next-line @next/next/no-img-element */}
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
                  <p className="complete-stat-number stat-pink">{avgRating}</p>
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

                <Link
                  href="/"
                  className="btn-secondary complete-secondary"
                >
                  <motion.div
                     style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                     whileHover={{ scale: 1.03 }}
                     whileTap={{ scale: 0.97 }}
                  >
                    <ExternalLink size={18} />
                    Create Your Own Love Notes
                  </motion.div>
                </Link>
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
