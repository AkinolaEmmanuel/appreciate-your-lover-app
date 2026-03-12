'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, LogIn, ChevronLeft, Building2 } from 'lucide-react';
import { GlobalLoader } from '@/components/GlobalLoader';
import { FallingHearts } from '@/components/FallingHearts';
import { WelcomeMode } from '@/components/onboarding/WelcomeMode';
import { OrganizationRegisterMode } from '@/components/onboarding/OrganizationRegisterMode';
import { LoginMode } from '@/components/onboarding/LoginMode';
import { loginStaff } from '@/app/actions/organizations';
import Link from 'next/link';

type Mode = 'welcome' | 'register' | 'login';

export default function OrganizationsLanding() {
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
            color="#3B82F6" 
            icon={<Users size={48} className="text-blue-500" fill="currentColor" />} 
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
          <FallingHearts color="#3B82F6" icon={<Users size={20} />} />
          {/* Header */}
          <header className="px-6 md:px-12 py-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors mr-2">
                <ChevronLeft size={20} />
              </Link>
              <Users size={26} fill="#3B82F6" color="#3B82F6" />
              <span className="text-xl font-bold tracking-tighter">Appreciate Pro</span>
            </div>
            
            {mode === 'welcome' ? (
              <button
                onClick={() => setMode('login')}
                className="text-white/70 hover:text-white flex items-center gap-2 font-semibold transition-colors"
              >
                <LogIn size={18} />
                Portal Login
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
          <main className="flex-1 flex items-center justify-center p-6 bg-gradient-to-b from-blue-900/10 to-transparent">
            <AnimatePresence mode="wait">
              {/* ── WELCOME / HERO ── */}
              {mode === 'welcome' && (
                <WelcomeMode 
                  onStart={() => setMode('register')} 
                  title={<>Elevate Your <span className="text-blue-500">Company Culture</span></>}
                  description="Foster a culture of gratitude and recognition. Empower your team to celebrate small wins and build lasting professional bonds."
                  color="#3B82F6"
                  icon={<Users size={72} fill="#3B82F6" color="#3B82F6" />}
                  maxWidth="max-w-5xl"
                />
              )}

              {/* ── REGISTER VIEW ── */}
              {mode === 'register' && (
                <OrganizationRegisterMode onGoToLogin={() => setMode('login')} />
              )}

              {/* ── LOGIN VIEW ── */}
              {mode === 'login' && (
                <LoginMode 
                  onRegister={() => setMode('register')}
                  type="organizations"
                  title="Organization Portal"
                  subtitle="Access your corporate appreciation dashboard"
                  color="#3B82F6"
                  icon={<Building2 size={32} className="text-blue-500" />}
                  registerText="Register Organization"
                  loginAction={loginStaff}
                />
              )}
            </AnimatePresence>
          </main>

          {/* Footer */}
          <footer className="p-8 text-center text-white/40">
            <p className="text-xs leading-relaxed mb-3 max-w-md mx-auto">
              💼 Professional recognition, <strong className="text-white/60">simplified</strong>. Built for teams that value every contribution.
            </p>
            <p className="text-xs">
              Made with 💙 by <a href="https://akinolaemmanuel.netlify.app" className="text-white hover:text-blue-500 font-semibold underline transition-colors">Emmanuel Akinola</a>
            </p>
          </footer>
        </motion.div>
      )}
    </div>
  );
}
