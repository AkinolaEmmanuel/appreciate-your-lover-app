'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, LogIn } from 'lucide-react';
import { GlobalLoader } from '@/components/GlobalLoader';
import { FallingHearts } from '@/components/FallingHearts';
import { WelcomeMode } from '@/components/onboarding/WelcomeMode';
import { RegisterMode } from '@/components/onboarding/RegisterMode';
import { LoginMode } from '@/components/onboarding/LoginMode';

type Mode = 'welcome' | 'register' | 'login';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<Mode>('welcome');

  const handleLoaderComplete = useCallback(() => {
    setLoading(false);
  }, []);

  return (
    <>
      {/* ── GLOBAL LOADER ── */}
      <AnimatePresence>
        {loading && <GlobalLoader onComplete={handleLoaderComplete} />}
      </AnimatePresence>

      {/* ── MAIN PAGE ── */}
      <AnimatePresence>
        {!loading && (
          <motion.div
            className="homepage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <FallingHearts />

            {/* Header */}
            <header className="homepage-header">
              <div className="homepage-header-inner">
                <div className="header-logo">
                  <Heart size={26} fill="#E91E63" color="#E91E63" />
                  <span className="header-logo-text">AppreciateYourLover</span>
                </div>
                
                {mode === 'welcome' ? (
                  <button
                    onClick={() => setMode('login')}
                    className="btn-ghost flex items-center gap-2"
                  >
                    <LogIn size={18} />
                    Login
                  </button>
                ) : (
                  <button
                    onClick={() => setMode('welcome')}
                    className="btn-ghost flex items-center gap-2"
                  >
                    ← Back
                  </button>
                )}
              </div>
            </header>

            {/* Main Content */}
            <main className="homepage-main">
              <AnimatePresence mode="wait">
                {/* ── WELCOME / HERO ── */}
                {mode === 'welcome' && (
                  <WelcomeMode onStart={() => setMode('register')} />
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
            <footer className="homepage-footer">
              <p className="text-xs text-[var(--text-muted)] text-center leading-relaxed" style={{ marginBottom: '12px' }}>
                🔒 Your love notes are <strong>end-to-end encrypted</strong>. Only you and your lover (with the secret key) can read them.
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Made with 💕 by <a href="https://akinolaemmanuel.netlify.app" className="text-white font-semibold underline">Emmanuel Akinola</a>
              </p>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
