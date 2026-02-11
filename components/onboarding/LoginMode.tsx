'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { LogIn, Mail, Sparkles, ArrowRight } from 'lucide-react';
import { loginByEmail } from '@/app/actions/register';

interface LoginModeProps {
  onRegister: () => void;
}

export function LoginMode({ onRegister }: LoginModeProps) {
  const router = useRouter();
  const [loginEmail, setLoginEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await loginByEmail(loginEmail);
      if (result.success && result.coupleId) {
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
          <p className="form-subtitle">Enter your email to access your love notes</p>
        </div>

        <form onSubmit={handleLogin} className="form-body">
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

          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="form-error"
            >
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
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles size={20} />
              </motion.div>
            ) : (
              <>
                Access My Love Notes
                <ArrowRight size={20} />
              </>
            )}
          </motion.button>
        </form>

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
