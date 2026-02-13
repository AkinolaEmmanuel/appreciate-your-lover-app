'use client';

import { useEffect, useState } from 'react';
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
  hasKeyBlob: boolean;
}

export function ReceiverView({ user, appreciations, hasKeyBlob }: ReceiverViewProps) {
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

  // Decryption Logic
  const [decryptedAppreciations, setDecryptedAppreciations] = useState<Appreciation[]>([]);
  const [isUnlocking, setIsUnlocking] = useState(true); // Is process running?
  const [isLocked, setIsLocked] = useState(true); // Is it locked (no key)?
  const [manualKeyInput, setManualKeyInput] = useState('');
  const [unlockError, setUnlockError] = useState('');

  const { totalRating, avgRating } = calculateStats(decryptedAppreciations);

  const attemptUnlock = async (key: string) => {
       const { decryptContent } = await import('@/lib/encryption'); 
       try {
           const decrypted = await Promise.all(appreciations.map(async (app) => {
               if (app.content.includes(':')) {
                   try {
                       const txt = await decryptContent(app.content, key);
                       return { ...app, content: txt };
                   } catch { return app; }
               }
               return app;
           }));
           setDecryptedAppreciations(decrypted);
           setIsLocked(false);
           setIsUnlocking(false);
           // Persist key in session
           sessionStorage.setItem(`key_${user.id}`, key);
       } catch (e) {
           console.error(e);
           setUnlockError('Invalid Key');
       }
  };

  useEffect(() => {
    // Legacy users without encryption — skip unlock, show notes directly
    if (!hasKeyBlob) {
      setDecryptedAppreciations(appreciations);
      setIsLocked(false);
      setIsUnlocking(false);
      return;
    }

    // Read key from sessionStorage (set during login)
    const storedKey = typeof window !== 'undefined'
      ? sessionStorage.getItem(`key_${user.id}`)
      : null;

    if (storedKey) {
      attemptUnlock(storedKey);
    } else {
       // No key found — stay locked, show manual entry
       setIsLocked(true);
       setIsUnlocking(false);
    }
  }, [appreciations]);

  const handleManualUnlock = (e: React.FormEvent) => {
      e.preventDefault();
      setUnlockError('');
      attemptUnlock(manualKeyInput.trim());
  };

  useEffect(() => {
    // Reset on mount/unmount to ensure fresh state
    resetReceiverState();
    return () => resetReceiverState();
  }, [resetReceiverState]);

  useEffect(() => {
    if (stage === 'reveal' && currentIndex < decryptedAppreciations.length) {
      const timer = setTimeout(() => {
        setCurrentIndex((i) => i + 1);
      }, 2500);
      return () => clearTimeout(timer);
    } else if (stage === 'reveal' && currentIndex >= decryptedAppreciations.length) {
      setTimeout(() => {
        setStage('complete');
        setShowConfetti(true);
      }, 1000);
    }
  }, [stage, currentIndex, decryptedAppreciations.length, setCurrentIndex, setStage, setShowConfetti]);

  const handleOpenEnvelope = () => {
    setStage('opening');
    setTimeout(() => setStage('reveal'), 1500);
  };

  const handleSkipToEnd = () => {
    setCurrentIndex(decryptedAppreciations.length);
    setStage('complete');
    setShowConfetti(true);
  };

  if (isUnlocking) {
     return (
       <div className="receiver-page flex items-center justify-center">
         <div className="text-center animate-pulse">
           <Heart size={48} className="mx-auto mb-4 text-[var(--pink)]" />
           <p className="text-white text-lg">Unlocking love notes...</p>
         </div>
       </div>
     );
  }

  if (isLocked) {
      return (
        <div className="receiver-page flex flex-col items-center justify-center p-4">
             <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center backdrop-blur-md">
                 <div className="mb-6 flex justify-center">
                     <div className="p-4 bg-pink-500/10 rounded-full">
                         <Heart size={32} className="text-pink-500" />
                     </div>
                 </div>
                 <h2 className="text-2xl font-bold text-white mb-2">Love Notes for You</h2>
                 <p className="text-gray-400 mb-6 text-sm">
                     To read what {user.sender_name} wrote, please enter the secret key shared with you.
                 </p>
                 <form onSubmit={handleManualUnlock} className="flex flex-col gap-3">
                     <input 
                        type="text" 
                        value={manualKeyInput}
                        onChange={(e) => setManualKeyInput(e.target.value)}
                        placeholder="Paste secret key..."
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500 transition-colors"
                        required
                     />
                     {unlockError && <p className="text-red-400 text-sm">{unlockError}</p>}
                     <button type="submit" className="hero-cta w-full justify-center">
                         Unlock My Notes
                     </button>
                 </form>
             </div>
        </div>
      );
  }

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
              {currentIndex + 1} of {decryptedAppreciations.length}
            </p>

            <AnimatePresence mode="wait">
              {currentIndex < decryptedAppreciations.length && (
                <motion.div
                  key={decryptedAppreciations[currentIndex].id}
                  initial={{ opacity: 0, y: 50, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -50, scale: 0.92 }}
                  className="reveal-card"
                >
                  {decryptedAppreciations[currentIndex].image_url && (
                    <div className="reveal-card-image-wrapper">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={decryptedAppreciations[currentIndex].image_url!}
                        alt="Love note"
                        className="reveal-card-image"
                      />
                    </div>
                  )}
                  <p className="reveal-card-text">{decryptedAppreciations[currentIndex].content}</p>
                  <div className="reveal-card-hearts">
                    {Array.from({ length: decryptedAppreciations[currentIndex].rating || 0 }, (_, i) => (
                      <Heart key={i} size={18} fill="#E91E63" color="#E91E63" />
                    ))}
                  </div>
                  {decryptedAppreciations[currentIndex].category && (
                    <span className="badge">
                      {CATEGORY_INFO[decryptedAppreciations[currentIndex].category as Category]?.emoji}{' '}
                      {CATEGORY_INFO[decryptedAppreciations[currentIndex].category as Category]?.label}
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
                {user.sender_name} shared {decryptedAppreciations.length} things they appreciate about you
              </motion.p>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="complete-stats"
              >
                <div className="complete-stat">
                  <p className="complete-stat-number stat-rose">{decryptedAppreciations.length}</p>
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
