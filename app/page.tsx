'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Mail, User, ArrowRight, Sparkles, LogIn } from 'lucide-react';
import { registerOrRetrieveCouple } from './actions/register';

type Mode = 'welcome' | 'register' | 'login';

interface FormData {
  senderName: string;
  senderEmail: string;
  loverName: string;
  loverEmail: string;
}

interface HeartData {
  id: number;
  left: string;
  top: string;
  delay: number;
  size: number;
  duration: number;
}

// Floating hearts background - client only to avoid hydration mismatch
function FloatingHearts() {
  const [hearts, setHearts] = useState<HeartData[]>([]);

  useEffect(() => {
    // Generate random positions only on client
    const generated = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      delay: Math.random() * 5,
      size: 12 + Math.random() * 16,
      duration: 5 + Math.random() * 4,
    }));
    setHearts(generated);
  }, []);

  if (hearts.length === 0) return null;

  return (
    <div className="floating-hearts">
      {hearts.map((heart) => (
        <motion.div
          key={heart.id}
          className="floating-heart"
          style={{ left: heart.left, top: heart.top, fontSize: heart.size }}
          animate={{
            y: [-20, 20, -20],
            rotate: [-10, 10, -10],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: heart.duration,
            delay: heart.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          ♥
        </motion.div>
      ))}
    </div>
  );
}


export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('welcome');
  const [formData, setFormData] = useState<FormData>({
    senderName: '',
    senderEmail: '',
    loverName: '',
    loverEmail: '',
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await registerOrRetrieveCouple(formData);
      if (result.success && result.coupleId) {
        router.push(`/love/${result.coupleId}`);
      } else {
        setError(result.error || 'Something went wrong');
      }
    } catch {
      setError('Failed to connect. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Import dynamically to avoid issues
      const { loginByEmail } = await import('./actions/register');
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
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="bg-animated" />
      <FloatingHearts />

      {/* Header */}
      <header className="relative z-10 p-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Heart className="text-rose-500" size={28} fill="currentColor" />
            <span className="text-xl font-bold">AppreciateYourLover</span>
          </div>
          {mode !== 'login' && (
            <button
              onClick={() => setMode('login')}
              className="btn-ghost flex items-center gap-2"
            >
              <LogIn size={18} />
              Login
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6 relative z-10">
        <AnimatePresence mode="wait">
          {/* WELCOME VIEW */}
          {mode === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center max-w-2xl"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="mb-8"
              >
                <Heart size={80} className="mx-auto text-rose-500" fill="currentColor" />
              </motion.div>

              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                Show Your <span className="gradient-text">Love</span>
              </h1>

              <p className="text-xl text-[var(--text-secondary)] mb-8 leading-relaxed">
                Create a beautiful collection of things you appreciate about your lover. 
                Send it as a surprise, or save it for Valentine&apos;s Day! 💝
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button
                  onClick={() => setMode('register')}
                  className="btn-primary flex items-center justify-center gap-3 text-lg"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Sparkles size={22} />
                  Get Started Free
                  <ArrowRight size={22} />
                </motion.button>
              </div>

              <p className="mt-8 text-[var(--text-muted)] text-sm">
                ✨ No passwords needed • Both of you can access with your emails
              </p>
            </motion.div>
          )}

          {/* REGISTER VIEW */}
          {mode === 'register' && (
            <motion.div
              key="register"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-lg"
            >
              <div className="card-glow p-8">
                <div className="text-center mb-8">
                  <Heart size={40} className="mx-auto text-rose-500 mb-4" fill="currentColor" />
                  <h2 className="text-2xl font-bold">Create Your Love Link</h2>
                  <p className="text-[var(--text-secondary)] mt-2">
                    One account for both of you 💕
                  </p>
                </div>

                <form onSubmit={handleRegister} className="space-y-6">
                  {/* Your Info */}
                  <div className="space-y-4">
                    <p className="text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider">
                      About You
                    </p>
                    <div className="input-group">
                      <User size={18} className="input-icon" />
                      <input
                        type="text"
                        value={formData.senderName}
                        onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
                        placeholder="Your name"
                        className="input input-with-icon"
                        required
                      />
                    </div>
                    <div className="input-group">
                      <Mail size={18} className="input-icon" />
                      <input
                        type="email"
                        value={formData.senderEmail}
                        onChange={(e) => setFormData({ ...formData, senderEmail: e.target.value })}
                        placeholder="Your email"
                        className="input input-with-icon"
                        required
                      />
                    </div>
                  </div>

                  {/* Lover's Info */}
                  <div className="space-y-4">
                    <p className="text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider">
                      About Your Lover
                    </p>
                    <div className="input-group">
                      <Heart size={18} className="input-icon" />
                      <input
                        type="text"
                        value={formData.loverName}
                        onChange={(e) => setFormData({ ...formData, loverName: e.target.value })}
                        placeholder="Their name"
                        className="input input-with-icon"
                        required
                      />
                    </div>
                    <div className="input-group">
                      <Mail size={18} className="input-icon" />
                      <input
                        type="email"
                        value={formData.loverEmail}
                        onChange={(e) => setFormData({ ...formData, loverEmail: e.target.value })}
                        placeholder="Their email"
                        className="input input-with-icon"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-rose-400 text-sm text-center"
                    >
                      {error}
                    </motion.p>
                  )}

                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary w-full flex items-center justify-center gap-3"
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
                        Create Love Link
                        <ArrowRight size={20} />
                      </>
                    )}
                  </motion.button>
                </form>

                <div className="mt-6 text-center">
                  <button
                    onClick={() => setMode('welcome')}
                    className="btn-ghost text-sm"
                  >
                    ← Back
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* LOGIN VIEW */}
          {mode === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-lg"
            >
              <div className="card-glow p-8">
                <div className="text-center mb-8">
                  <LogIn size={40} className="mx-auto text-rose-500 mb-4" />
                  <h2 className="text-2xl font-bold">Welcome Back</h2>
                  <p className="text-[var(--text-secondary)] mt-2">
                    Enter your email to access your love notes
                  </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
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
                      className="text-rose-400 text-sm text-center"
                    >
                      {error}
                    </motion.p>
                  )}

                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary w-full flex items-center justify-center gap-3"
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

                <div className="text-center">
                  <p className="text-[var(--text-muted)] text-sm mb-4">
                    Don&apos;t have an account yet?
                  </p>
                  <button
                    onClick={() => setMode('register')}
                    className="btn-secondary"
                  >
                    Create New Love Link
                  </button>
                </div>

                <div className="mt-6 text-center">
                  <button
                    onClick={() => setMode('welcome')}
                    className="btn-ghost text-sm"
                  >
                    ← Back
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative z-10 p-6 text-center text-[var(--text-muted)] text-sm">
        Made with 💕 for lovers everywhere
      </footer>
    </div>
  );
}
