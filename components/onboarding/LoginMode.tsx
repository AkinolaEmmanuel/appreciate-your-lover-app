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
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="form-container"
    >
      <div className="form-card">
        <div className="form-header">
          <LogIn size={36} color="#E91E63" />
          <h2 className="form-title">Welcome Back</h2>
          <p className="form-subtitle">Access your love notes</p>
        </div>

        {/* ── TAB SWITCHER ── */}
        <div style={{
          display: 'flex',
          gap: '4px',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: '10px',
          padding: '4px',
          marginBottom: '20px',
        }}>
          <button
            type="button"
            onClick={() => { setTab('emails'); setError(null); }}
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s',
              background: tab === 'emails' ? 'rgba(233, 30, 99, 0.15)' : 'transparent',
              color: tab === 'emails' ? '#E91E63' : '#888',
            }}
          >
            <Mail size={14} />
            Both Emails
          </button>
          <button
            type="button"
            onClick={() => { setTab('key'); setError(null); }}
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s',
              background: tab === 'key' ? 'rgba(233, 30, 99, 0.15)' : 'transparent',
              color: tab === 'key' ? '#E91E63' : '#888',
            }}
          >
            <Key size={14} />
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
              className="form-body"
            >
              <div className="input-group">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  value={yourEmail}
                  onChange={(e) => setYourEmail(e.target.value)}
                  placeholder="Your email"
                  className="input input-with-icon"
                  required
                />
              </div>

              <div className="input-group">
                <Heart size={18} className="input-icon" />
                <input
                  type="email"
                  value={loverEmail}
                  onChange={(e) => setLoverEmail(e.target.value)}
                  placeholder="Your lover's email"
                  className="input input-with-icon"
                  required
                />
              </div>

              {error && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="form-error">
                  {error}
                </motion.p>
              )}

              <motion.button
                type="submit"
                disabled={isLoading}
                className="hero-cta form-submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isLoading ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                    <Sparkles size={20} />
                  </motion.div>
                ) : (
                  <>
                    Access My Love Notes
                    <ArrowRight size={20} />
                  </>
                )}
              </motion.button>

              <p style={{ color: '#666', fontSize: '12px', textAlign: 'center', marginTop: '8px' }}>
                We verify both emails match to confirm your identity
              </p>

              {/* Recovery Option */}
              <button
                type="button"
                onClick={handleRecovery}
                disabled={isSendingRecovery}
                className="btn-ghost"
                style={{ width: '100%', fontSize: '13px', marginTop: '4px', justifyContent: 'center', gap: '6px', display: 'flex', alignItems: 'center' }}
              >
                <Send size={14} />
                {isSendingRecovery ? 'Sending...' : 'Forgot key or didn\'t receive one? Email me'}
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
              className="form-body"
            >
              <div className="input-group">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Your email"
                  className="input input-with-icon"
                  required
                />
              </div>

              <div className="input-group">
                <Key size={18} className="input-icon" />
                <input
                  type="text"
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  placeholder="Your secret key"
                  className="input input-with-icon"
                  style={{ fontFamily: 'monospace' }}
                />
              </div>

              {error && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="form-error">
                  {error}
                </motion.p>
              )}

              <motion.button
                type="submit"
                disabled={isLoading}
                className="hero-cta form-submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isLoading ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                    <Sparkles size={20} />
                  </motion.div>
                ) : (
                  <>
                    Unlock My Love Notes
                    <ArrowRight size={20} />
                  </>
                )}
              </motion.button>

              {/* Recovery Option */}
              <button
                type="button"
                onClick={handleRecovery}
                disabled={isSendingRecovery}
                className="btn-ghost"
                style={{ width: '100%', fontSize: '13px', marginTop: '4px', justifyContent: 'center', gap: '6px', display: 'flex', alignItems: 'center' }}
              >
                <Send size={14} />
                {isSendingRecovery ? 'Sending...' : 'Forgot key? Send recovery email'}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="divider" />

        <div className="form-alt">
          <p className="form-alt-text">Don&apos;t have an account yet?</p>
          <button onClick={onRegister} className="btn-secondary">
            Create New Love Link
          </button>
        </div>

      </div>
    </motion.div>
  );
}
