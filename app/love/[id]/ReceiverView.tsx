'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Send, ChevronDown, ExternalLink } from 'lucide-react';
import { User } from '@/lib/supabase';
import { Appreciation } from '@/app/actions/appreciations';
import { CATEGORY_INFO, Category } from '@/data/catalogue';

interface ReceiverViewProps {
  user: User;
  appreciations: Appreciation[];
}

// Confetti component
function Confetti() {
  const confetti = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: Math.random() * 2,
    color: ['#E91E63', '#FF4081', '#FF80AB', '#FFD700', '#FF6B6B'][Math.floor(Math.random() * 5)],
    size: 8 + Math.random() * 8,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {confetti.map((c) => (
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

export function ReceiverView({ user, appreciations }: ReceiverViewProps) {
  const [stage, setStage] = useState<'envelope' | 'opening' | 'reveal' | 'complete'>('envelope');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);

  const totalRating = appreciations.reduce((sum, a) => sum + (a.rating || 0), 0);
  const avgRating = appreciations.length > 0 ? (totalRating / appreciations.length).toFixed(1) : '0';

  useEffect(() => {
    if (stage === 'reveal' && currentIndex < appreciations.length) {
      const timer = setTimeout(() => {
        setCurrentIndex((i) => i + 1);
      }, 2000);
      return () => clearTimeout(timer);
    } else if (stage === 'reveal' && currentIndex >= appreciations.length) {
      setTimeout(() => {
        setStage('complete');
        setShowConfetti(true);
      }, 1000);
    }
  }, [stage, currentIndex, appreciations.length]);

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
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="bg-animated" />
      {showConfetti && <Confetti />}

      {/* ENVELOPE STAGE */}
      <AnimatePresence mode="wait">
        {stage === 'envelope' && (
          <motion.div
            key="envelope"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex items-center justify-center p-6"
          >
            <div className="text-center">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[var(--text-secondary)] text-lg mb-4"
              >
                Hey {user.lover_name}! 💕
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-3xl md:text-4xl font-bold mb-8"
              >
                You have a love letter from <span className="gradient-text">{user.sender_name}</span>
              </motion.h1>

              {/* Envelope */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="relative w-64 h-48 mx-auto mb-8 cursor-pointer"
                onClick={handleOpenEnvelope}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {/* Envelope Body */}
                <div className="absolute inset-0 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl shadow-2xl" />
                
                {/* Envelope Flap */}
                <div 
                  className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-br from-rose-400 to-rose-500 rounded-t-xl"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    transformOrigin: 'top',
                  }}
                />
                
                {/* Heart Seal */}
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                >
                  <Heart size={48} fill="white" className="text-white drop-shadow-lg" />
                </motion.div>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-[var(--text-muted)]"
              >
                Tap the envelope to open 💌
              </motion.p>
            </div>
          </motion.div>
        )}

        {/* OPENING STAGE */}
        {stage === 'opening' && (
          <motion.div
            key="opening"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex items-center justify-center p-6"
          >
            <motion.div
              animate={{ 
                rotateY: [0, 180],
                scale: [1, 1.2, 0.8],
              }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
              className="text-center"
            >
              <Heart size={100} fill="#E91E63" className="mx-auto text-rose-500" />
            </motion.div>
          </motion.div>
        )}

        {/* REVEAL STAGE */}
        {stage === 'reveal' && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-6"
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[var(--text-muted)] mb-4"
            >
              {currentIndex + 1} of {appreciations.length}
            </motion.p>

            <AnimatePresence mode="wait">
              {currentIndex < appreciations.length && (
                <motion.div
                  key={appreciations[currentIndex].id}
                  initial={{ opacity: 0, y: 50, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -50, scale: 0.9 }}
                  className="card-glow p-8 max-w-lg text-center"
                >
                  <p className="text-xl md:text-2xl mb-6">{appreciations[currentIndex].content}</p>
                  <div className="flex justify-center gap-1 mb-4">
                    {Array.from({ length: appreciations[currentIndex].rating || 0 }, (_, i) => (
                      <Heart key={i} size={20} fill="#E91E63" className="text-rose-500" />
                    ))}
                  </div>
                  {appreciations[currentIndex].category && (
                    <span className="badge">
                      {CATEGORY_INFO[appreciations[currentIndex].category as Category]?.label}
                    </span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={handleSkipToEnd}
              className="btn-ghost mt-8 flex items-center gap-2"
            >
              Skip to end
              <ChevronDown size={18} />
            </button>
          </motion.div>
        )}

        {/* COMPLETE STAGE */}
        {stage === 'complete' && (
          <motion.div
            key="complete"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex items-center justify-center p-6"
          >
            <div className="text-center max-w-lg">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              >
                <Heart size={80} fill="#E91E63" className="mx-auto text-rose-500 mb-6" />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-4xl font-bold mb-4"
              >
                I Love You! 💕
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-[var(--text-secondary)] text-lg mb-6"
              >
                {user.sender_name} shared {appreciations.length} things they appreciate about you
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="card p-6 mb-8"
              >
                <div className="flex justify-center gap-8">
                  <div className="text-center">
                    <p className="text-3xl font-bold gradient-text">{appreciations.length}</p>
                    <p className="text-sm text-[var(--text-muted)]">Love Notes</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-rose-400">{avgRating}/10</p>
                    <p className="text-sm text-[var(--text-muted)]">Avg Rating</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-yellow-400">{totalRating}</p>
                    <p className="text-sm text-[var(--text-muted)]">Total Hearts</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="space-y-4"
              >
                <motion.button
                  className="btn-primary w-full flex items-center justify-center gap-3"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Send size={20} />
                  Send a Return Message
                </motion.button>

                <motion.a
                  href="/"
                  className="btn-secondary w-full flex items-center justify-center gap-3"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ExternalLink size={20} />
                  Create Your Own Love Notes
                </motion.a>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="text-[var(--text-muted)] text-sm mt-8"
              >
                ✨ Keep the love going year-round!
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
