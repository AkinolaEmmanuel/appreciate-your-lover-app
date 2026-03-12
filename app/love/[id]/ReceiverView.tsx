'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Send, ChevronDown, ExternalLink, Sparkles, Lock, Key } from 'lucide-react';
import Link from 'next/link';
import { User } from '@/lib/types';
import { Appreciation } from '@/lib/types';
import { CATEGORY_INFO, Category } from '@/data/catalogue';
import { useReceiverStore } from '@/store/receiverStore';
import { Confetti } from '@/components/ui/Confetti';
import { FallingHearts } from '@/components/FallingHearts';
import { ReturnMessageModal } from '@/components/modals/ReturnMessageModal';
import { calculateStats } from '@/lib/utils';

interface ReceiverViewProps {
  user: User;
  appreciations: Appreciation[];
  hasKeyBlob: boolean;
  // Theme props
  primaryColor?: string;
  themeName?: 'rose' | 'blue' | 'emerald';
  icon?: React.ReactNode;
  titlePrefix?: string;
  finalMessage?: string;
  finalSubtitle?: string;
}

export function ReceiverView({ 
  user, 
  appreciations, 
  hasKeyBlob,
  primaryColor = '#E91E63',
  themeName = 'rose',
  icon,
  titlePrefix = "A LOVE LETTER",
  finalMessage = "I LOVE YOU!",
  finalSubtitle
}: ReceiverViewProps) {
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

  const [decryptedAppreciations, setDecryptedAppreciations] = useState<Appreciation[]>([]);
  const [isUnlocking, setIsUnlocking] = useState(true);
  const [isLocked, setIsLocked] = useState(true);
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
           sessionStorage.setItem(`key_${user.id}`, key);
       } catch (e) {
           console.error(e);
           setUnlockError('Invalid Key');
       }
  };

  useEffect(() => {
    if (!hasKeyBlob) {
      setDecryptedAppreciations(appreciations);
      setIsLocked(false);
      setIsUnlocking(false);
      return;
    }

    const storedKey = typeof window !== 'undefined'
      ? sessionStorage.getItem(`key_${user.id}`)
      : null;

    if (storedKey) {
      attemptUnlock(storedKey);
    } else {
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
    resetReceiverState();
    return () => resetReceiverState();
  }, [resetReceiverState]);

  useEffect(() => {
    if (stage === 'reveal' && currentIndex < decryptedAppreciations.length) {
      const timer = setTimeout(() => {
        setCurrentIndex((i) => i + 1);
      }, 3500); // Slower, more emotional pace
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
    setTimeout(() => setStage('reveal'), 2000);
  };

  const handleSkipToEnd = () => {
    setCurrentIndex(decryptedAppreciations.length);
    setStage('complete');
    setShowConfetti(true);
  };

  const colorClasses: Record<string, string> = {
    rose: 'rose',
    blue: 'blue',
    emerald: 'emerald'
  };

  const c = colorClasses[themeName] || 'rose';

  if (isUnlocking) {
     return (
       <div className="min-h-screen bg-black flex items-center justify-center font-montserrat px-6">
         <div className="text-center">
           <motion.div
             animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
             transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
             className="mb-6 flex justify-center"
           >
              {icon || <Heart size={64} style={{ color: primaryColor }} className="blur-[1px]" fill={primaryColor} />}
           </motion.div>
           <p className="text-white/60 font-bold uppercase tracking-[0.3em] text-xs">Unlocking your memories...</p>
         </div>
       </div>
     );
  }

  if (isLocked) {
      return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 font-montserrat">
             <div className="max-w-md w-full bg-[#0a0a0a] border border-white/10 rounded-3xl p-10 shadow-2xl backdrop-blur-xl text-center">
                 <div className="mb-8 flex justify-center">
                     <div className={`p-5 rounded-2xl bg-${c}-500/10`}>
                         <Lock size={32} className={`text-${c}-500`} />
                     </div>
                 </div>
                 <h2 className="text-3xl font-bold text-white mb-2 tracking-tighter">Private Notes</h2>
                 <p className="text-white/40 mb-8 text-sm font-medium leading-relaxed">
                     To read what <span className="text-white font-bold">{user.sender_name}</span> wrote, please enter the secret key shared with you.
                 </p>
                 <form onSubmit={handleManualUnlock} className="space-y-4">
                     <div className="relative">
                        <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                        <input 
                            type="text" 
                            value={manualKeyInput}
                            onChange={(e) => setManualKeyInput(e.target.value)}
                            placeholder="Enter Secret Key"
                            className={`w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-white/20 focus:outline-none transition-all font-mono text-sm focus:border-${c}-500`}
                            required
                        />
                     </div>
                     {unlockError && <p className={`text-${c}-500 text-xs font-bold uppercase tracking-widest`}>{unlockError}</p>}
                     <button type="submit" className={`w-full bg-${c}-600 hover:bg-${c}-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest text-sm shadow-xl shadow-${c}-900/20`}>
                         Unlock My Notes
                         <Sparkles size={18} />
                     </button>
                 </form>
             </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-black text-white font-montserrat overflow-hidden relative">
      {showConfetti && <Confetti />}
      <FallingHearts color={primaryColor} icon={icon} />

      <AnimatePresence mode="wait">
        {/* ── ENVELOPE STAGE ── */}
        {stage === 'envelope' && (
          <motion.div
            key="envelope"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center px-6"
          >
            <div className="text-center max-w-2xl relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`inline-block px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.3em] mb-8 border bg-${c}-500/10 text-${c}-500 border-${c}-500/20`}
              >
                Personal Message Shared
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="text-5xl md:text-7xl font-bold mb-12 tracking-tighter leading-none"
              >
                {titlePrefix} <br />
                FROM <span className={`text-${c}-500`}>{user.sender_name.toUpperCase()}</span>
              </motion.h1>

              {/* Modern Envelope */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0, y: 30 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="relative cursor-pointer group"
                onClick={handleOpenEnvelope}
              >
                 <motion.div 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`w-48 h-32 md:w-64 md:h-44 bg-${c}-600 rounded-3xl mx-auto shadow-[0_30px_60px_-15px_rgba(30,144,255,0.5)] flex items-center justify-center relative overflow-hidden`}
                    style={{ 
                         backgroundColor: primaryColor,
                         boxShadow: `0 30px 60px -15px ${primaryColor}66`
                    }}
                 >
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    {icon || <Heart size={48} fill="white" className="text-white relative z-10 drop-shadow-2xl" />}
                    <div className="absolute top-0 inset-x-0 h-1/2 bg-white/5 skew-y-6 -translate-y-4" />
                 </motion.div>
                 
                 <motion.p 
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40 mt-10"
                 >
                    Tap to open 💌
                 </motion.p>
              </motion.div>

              {/* Ambient Glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[500px] blur-[150px] -z-10" style={{ backgroundColor: `${primaryColor}1a` }} />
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
            className="absolute inset-0 flex items-center justify-center"
          >
            <motion.div
              animate={{
                rotate: [0, 180, 360],
                scale: [1, 2.5, 0],
                opacity: [1, 0.8, 0]
              }}
              transition={{ duration: 2, ease: "anticipate" }}
            >
              {icon || <Heart size={120} style={{ color: primaryColor }} fill={primaryColor} className="blur-[1px]" />}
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
            className="flex flex-col items-center justify-center min-h-screen px-6"
          >
            <div className="absolute top-12 text-[10px] font-bold uppercase tracking-[0.4em] text-white/30">
               Note {currentIndex + 1} of {decryptedAppreciations.length}
            </div>

            <AnimatePresence mode="wait">
              {currentIndex < decryptedAppreciations.length && (
                <motion.div
                  key={decryptedAppreciations[currentIndex].id}
                  initial={{ opacity: 0, y: 60, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -60, scale: 0.9 }}
                  transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
                  className="max-w-2xl w-full"
                >
                  {decryptedAppreciations[currentIndex].image_url && (
                    <div className="mb-10 rounded-3xl overflow-hidden border border-white/10 shadow-3xl aspect-video relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={decryptedAppreciations[currentIndex].image_url!}
                        alt="Shared memory"
                        className="w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-1000"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    </div>
                  )}

                  <div className="text-center space-y-8">
                      <blockquote className="text-3xl md:text-5xl font-bold text-white italic leading-[1.1] tracking-tight">
                        &ldquo;{decryptedAppreciations[currentIndex].content}&rdquo;
                      </blockquote>
                      
                      <div className="flex items-center justify-center gap-1.5 opacity-60">
                        {Array.from({ length: 10 }, (_, i) => (
                           <Heart 
                              key={i} 
                              size={20} 
                              fill={i < (decryptedAppreciations[currentIndex].rating || 0) ? primaryColor : 'transparent'} 
                              style={{ color: i < (decryptedAppreciations[currentIndex].rating || 0) ? primaryColor : 'rgba(255,255,255,0.1)' }}
                           />
                        ))}
                      </div>

                      {decryptedAppreciations[currentIndex].category && (
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/5 text-[10px] font-bold tracking-widest uppercase text-white/40">
                          {CATEGORY_INFO[decryptedAppreciations[currentIndex].category as Category]?.emoji}
                          <span>{CATEGORY_INFO[decryptedAppreciations[currentIndex].category as Category]?.label}</span>
                        </div>
                      )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button onClick={handleSkipToEnd} className="absolute bottom-12 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/30 hover:text-white transition-colors">
              Skip Reveal Flow
              <ChevronDown size={14} className="animate-bounce" />
            </button>
          </motion.div>
        )}

        {/* ── COMPLETE STAGE ── */}
        {stage === 'complete' && (
          <motion.div
            key="complete"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center min-h-screen p-8"
          >
            <div className="max-w-3xl w-full text-center space-y-12">
              <motion.div
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 12, stiffness: 100 }}
                className="relative inline-block"
              >
                {icon ? (
                    <div style={{ color: primaryColor, filter: `drop-shadow(0 0 40px ${primaryColor}66)` }}>
                        {icon}
                    </div>
                ) : (
                    <Heart size={100} style={{ color: primaryColor, filter: `drop-shadow(0 0 40px ${primaryColor}66)` }} fill={primaryColor} />
                )}
                <motion.div 
                   animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0.8, 0.5] }}
                   transition={{ duration: 2, repeat: Infinity }}
                   className="absolute -top-4 -right-4"
                >
                   <Sparkles size={32} className="text-amber-400" />
                </motion.div>
              </motion.div>

              <div className="space-y-4">
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-5xl md:text-7xl font-bold tracking-tighter"
                >
                  {finalMessage}
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-lg md:text-xl text-white/50 font-medium max-w-lg mx-auto leading-relaxed"
                >
                  {finalSubtitle || `${user.sender_name} shared ${decryptedAppreciations.length} special notes just for you.`}
                </motion.p>
              </div>

              {/* Stats Visualization */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="grid grid-cols-3 gap-4 max-w-xl mx-auto py-8 px-8 bg-white/5 border border-white/10 rounded-3xl"
              >
                <div className="text-center">
                  <p className={`text-4xl font-bold mb-1 text-${c}-500`} style={{ color: primaryColor }}>{decryptedAppreciations.length}</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Notes</p>
                </div>
                <div className="w-px h-12 bg-white/10 mx-auto" />
                <div className="text-center">
                  <p className="text-4xl font-bold text-emerald-500 mb-1">{avgRating}</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Rating</p>
                </div>
                <div className="w-px h-12 bg-white/10 mx-auto hidden sm:block" />
                <div className="text-center hidden sm:block">
                  <p className="text-4xl font-bold text-amber-500 mb-1">{totalRating}</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Points</p>
                </div>
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-6"
              >
                <motion.button
                  onClick={() => setShowReturnModal(true)}
                  className={`flex-1 w-full text-white font-bold py-5 px-10 rounded-2xl flex items-center justify-center gap-3 transition-all transform hover:scale-105 active:scale-95 shadow-xl uppercase tracking-widest text-sm bg-${c}-600 hover:bg-${c}-700 shadow-${c}-900/20`}
                  style={{ backgroundColor: primaryColor }}
                >
                  <Send size={20} />
                  Send Response
                </motion.button>

                <Link
                  href="/"
                  className="flex-1 w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-5 px-10 rounded-2xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest text-sm"
                >
                  <ExternalLink size={20} className="text-white/40" />
                  Try AppreciateYourOrg
                </Link>
              </motion.div>
            </div>

            {/* Ambient Background Glow */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-96 blur-[150px] -z-10" style={{ backgroundColor: `${primaryColor}1a` }} />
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
            primaryColor={primaryColor}
            icon={icon}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
