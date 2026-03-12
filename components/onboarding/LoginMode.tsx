'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, Mail, Key, Heart, Sparkles, ArrowRight, Send } from 'lucide-react';
import { loginByEmail, loginByBothEmails } from '@/app/actions/register';
import { toast } from 'sonner';

interface LoginModeProps {
  onRegister: () => void;
}

type LoginTab = 'key' | 'emails';

export function LoginMode({ onRegister }: LoginModeProps) {
  const router = useRouter();
  const [tab, setTab] = useState<LoginTab>('emails');

  // Key login state
  const [loginEmail, setLoginEmail] = useState('');
  const [secretKey, setSecretKey] = useState('');

  // Dual-email login state
  const [yourEmail, setYourEmail] = useState('');
  const [loverEmail, setLoverEmail] = useState('');

  // Shared state
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingRecovery, setIsSendingRecovery] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── KEY LOGIN: email + secret key ──
  const handleKeyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!secretKey.trim()) {
      setError('Please enter your secret key');
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginByEmail(loginEmail, true);
      if (result.success && result.coupleId) {
        sessionStorage.setItem(`key_${result.coupleId}`, secretKey.trim());
        router.push(`/love/${result.coupleId}`);
      } else {
        setError(result.error || 'No account found with this email');
      }
    } catch {
      setError('Failed to connect. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── DUAL-EMAIL LOGIN: both emails → server decrypts key ──
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await loginByBothEmails(yourEmail, loverEmail);
      if (result.success && result.coupleId && result.encryptionKey) {
        sessionStorage.setItem(`key_${result.coupleId}`, result.encryptionKey);
        router.push(`/love/${result.coupleId}`);
      } else {
        setError(result.error || 'No matching account found');
      }
    } catch {
      setError('Failed to connect. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── RECOVERY EMAIL ──
  const handleRecovery = async () => {
    const email = tab === 'key' ? loginEmail : yourEmail;
    if (!email.trim()) {
      setError('Enter your email first');
      return;
    }
    setError(null);
    setIsSendingRecovery(true);
    try {
      const result = await loginByEmail(email, false);
      if (result.success) {
        toast.success('Recovery email sent! Check your inbox.');
      } else {
        setError(result.error || 'Could not send recovery email');
      }
    } catch {
      setError('Failed to send recovery email.');
    } finally {
      setIsSendingRecovery(false);
    }
  };

  return (
    <motion.div
      key="login"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-md"
    >
      <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 bg-rose-500/10 rounded-2xl mb-4">
             <LogIn size={32} className="text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h2>
          <p className="text-sm text-white/50 mt-1">Access your love linked notes</p>
        </div>

        {/* ── TAB SWITCHER ── */}
        <div className="flex p-1 bg-white/5 rounded-xl mb-8">
          <button
            type="button"
            onClick={() => { setTab('emails'); setError(null); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${tab === 'emails' ? 'bg-rose-500 text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
          >
            <Mail size={16} />
            Dual Email
          </button>
          <button
            type="button"
            onClick={() => { setTab('key'); setError(null); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${tab === 'key' ? 'bg-rose-500 text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
          >
            <Key size={16} />
            Secret Key
          </button>
        </div>

        {/* ── FORMS ── */}
        <AnimatePresence mode="wait">
          {tab === 'emails' ? (
            <motion.form
              key="emails-form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleEmailLogin}
              className="space-y-4"
            >
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="email"
                  value={yourEmail}
                  onChange={(e) => setYourEmail(e.target.value)}
                  placeholder="Your email"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all font-medium"
                  required
                />
              </div>

              <div className="relative">
                <Heart size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="email"
                  value={loverEmail}
                  onChange={(e) => setLoverEmail(e.target.value)}
                  placeholder="Your lover's email"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all font-medium"
                  required
                />
              </div>

              {error && (
                <p className="text-rose-500 text-sm text-center font-semibold bg-rose-500/10 py-2 rounded-lg border border-rose-500/20">
                  {error}
                </p>
              )}

              <motion.button
                type="submit"
                disabled={isLoading}
                className="w-full bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] shadow-xl shadow-rose-900/20"
                whileHover={{ scale: 1.01 }}
              >
                {isLoading ? (
                  <Sparkles size={20} className="animate-spin" />
                ) : (
                  <>
                    Access My Love Linked Notes
                    <ArrowRight size={20} />
                  </>
                )}
              </motion.button>

              <button
                type="button"
                onClick={handleRecovery}
                disabled={isSendingRecovery}
                className="w-full text-white/40 hover:text-white/60 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 py-2 transition-colors"
              >
                <Send size={14} />
                {isSendingRecovery ? 'Sending...' : "Forgot key? Send recovery email"}
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="key-form"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleKeyLogin}
              className="space-y-4"
            >
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Your email"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all font-medium"
                  required
                />
              </div>

              <div className="relative">
                <Key size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  placeholder="Your secret key"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all font-mono"
                />
              </div>

              {error && (
                <p className="text-rose-500 text-sm text-center font-semibold bg-rose-500/10 py-2 rounded-lg border border-rose-500/20">
                  {error}
                </p>
              )}

              <motion.button
                type="submit"
                disabled={isLoading}
                className="w-full bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] shadow-xl shadow-rose-900/20"
                whileHover={{ scale: 1.01 }}
              >
                {isLoading ? (
                  <Sparkles size={20} className="animate-spin" />
                ) : (
                  <>
                    Unlock My Love Linked Notes
                    <ArrowRight size={20} />
                  </>
                )}
              </motion.button>

              <button
                type="button"
                onClick={handleRecovery}
                disabled={isSendingRecovery}
                className="w-full text-white/40 hover:text-white/60 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 py-2 transition-colors"
                >
                <Send size={14} />
                {isSendingRecovery ? 'Sending...' : 'Forgot key? Send recovery email'}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="h-px bg-white/5 my-8" />

        <div className="text-center">
          <p className="text-white/40 text-xs font-bold uppercase tracking-[0.2em] mb-4">Don&apos;t have an account yet?</p>
          <button 
            onClick={onRegister} 
            className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black py-4 rounded-2xl transition-all uppercase tracking-widest text-sm"
          >
            Create New Love Link
          </button>
        </div>
      </div>
    </motion.div>
  );
}
