'use client';

import { useState, useCallback } from 'react';
import { Metadata } from 'next';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, LogIn, ChevronLeft } from 'lucide-react';
import { GlobalLoader } from '@/components/GlobalLoader';
import { FallingHearts } from '@/components/FallingHearts';
import { WelcomeMode } from '@/components/onboarding/WelcomeMode';
import { RegisterMode } from '@/components/onboarding/RegisterMode';
import { LoginMode } from '@/components/onboarding/LoginMode';
import Link from 'next/link';

type Mode = 'welcome' | 'register' | 'login';

export default function LoversLanding() {
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<Mode>('welcome');

  const handleLoaderComplete = useCallback(() => {
    setLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden font-montserrat">
      {/* ── GLOBAL LOADER ── */}
      <AnimatePresence>
        {loading && (
          <GlobalLoader 
            onComplete={handleLoaderComplete} 
            color="#E91E63" 
            icon={<Heart size={48} className="text-[#E91E63]" fill="currentColor" />}
          />
        )}
      </AnimatePresence>

      {/* ── MAIN PAGE ── */}
      {!loading && (
        <motion.div
          className="flex-1 flex flex-col relative z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <FallingHearts />

          {/* Header */}
          <header className="px-6 md:px-12 py-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors mr-2">
                <ChevronLeft size={20} />
              </Link>
              <Heart size={26} fill="#E91E63" color="#E91E63" />
              <span className="text-xl font-bold tracking-tighter">AppreciateYourLover</span>
            </div>
            
            {mode === 'welcome' ? (
              <button
                onClick={() => setMode('login')}
                className="text-white/70 hover:text-white flex items-center gap-2 font-semibold transition-colors"
              >
                <LogIn size={18} />
                Login
              </button>
            ) : (
              <button
                onClick={() => setMode('welcome')}
                className="text-white/70 hover:text-white flex items-center gap-2 font-semibold transition-colors"
              >
                ← Back
              </button>
            )}
          </header>

          {/* Main Content */}
          <main className="flex-1 flex items-center justify-center p-6">
            <AnimatePresence mode="wait">
              {/* ── WELCOME / HERO ── */}
              {mode === 'welcome' && (
                <WelcomeMode 
                  onStart={() => setMode('register')} 
                  title={<>Welcome to <span className="text-[#e91e63]">Appreciate Your Lover</span></>}
                  description="Create beautiful collections of things you appreciate about your lover and send them as a heart-warming surprise 💝"
                  color="#e91e63"
                  icon={<Heart size={72} fill="#E91E63" color="#E91E63" />}
                />
              )}

              {/* ── REGISTER VIEW ── */}
              {mode === 'register' && (
                <RegisterMode onGoToLogin={() => setMode('login')} />
              )}

              {/* ── LOGIN VIEW ── */}
              {mode === 'login' && (
                <LoginMode 
                  onRegister={() => setMode('register')} 
                />
              )}
            </AnimatePresence>
          </main>

          {/* Footer */}
          <footer className="p-8 text-center text-white/40">
            <p className="text-xs leading-relaxed mb-3 max-w-md mx-auto">
              🔒 Your love notes are <strong className="text-white/60">end-to-end encrypted</strong>. Only you and your lover can read them.
            </p>
            <p className="text-xs">
              Made with 💕 by <a href="https://akinolaemmanuel.netlify.app" className="text-white hover:text-rose-500 font-semibold underline transition-colors">Emmanuel Akinola</a>
            </p>
          </footer>
        </motion.div>
      )}
    </div>
  );
}
