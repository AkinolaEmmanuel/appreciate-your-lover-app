'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, Mail, Key, Sparkles, ArrowRight, Send, ShieldCheck, Heart } from 'lucide-react';
import { toast } from 'sonner';

interface LoginModeProps {
  onRegister: () => void;
  type?: 'lovers' | 'organizations';
  title?: string;
  subtitle?: string;
  color?: string;
  icon?: React.ReactNode;
  registerText?: string;
  loginAction?: (email: string, key?: string) => Promise<{ success: boolean; id?: string; error?: string }>;
}

export function LoginMode({ 
  onRegister, 
  type = 'lovers',
  title = "Welcome Back",
  subtitle = "Access your secure workspace",
  color = "#E91E63",
  icon,
  registerText = "Create New Account",
  loginAction
}: LoginModeProps) {
  const router = useRouter();
  const [tab, setTab] = useState<'key' | 'emails'>(type === 'organizations' ? 'key' : 'emails');

  // Form state
  const [email1, setEmail1] = useState('');
  const [email2, setEmail2] = useState('');
  const [secretKey, setSecretKey] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // If a custom login action is provided, use it
      if (loginAction) {
        const result = await (loginAction as any)(email1, secretKey);
        if (result.success && result.id) {
          // Store key if returned (for organizations)
          if (result.encryptionKey) {
            sessionStorage.setItem(`key_${result.id}`, result.encryptionKey);
          }

          // Redirect to descriptive path if possible
          if (result.orgSlug && result.staffSlug) {
             router.push(`/love/${result.orgSlug}/${result.staffSlug}`);
          } else {
             router.push(`/love/${result.id}`);
          }
          return;
        } else {
          setError(result.error || 'Login failed');
          return;
        }
      }

      // Default Lovers Logic (if no loginAction provided)
      const { loginByEmail, loginByBothEmails } = await import('@/app/actions/register');
      
      if (tab === 'key') {
        const result = await loginByEmail(email1, true);
        if (result.success && result.coupleId) {
          sessionStorage.setItem(`key_${result.coupleId}`, secretKey.trim());
          router.push(`/love/${result.coupleId}`);
        } else {
          setError(result.error || 'No account found');
        }
      } else {
        const result = await loginByBothEmails(email1, email2);
        if (result.success && result.coupleId && result.encryptionKey) {
          sessionStorage.setItem(`key_${result.coupleId}`, result.encryptionKey);
          router.push(`/love/${result.coupleId}`);
        } else {
          setError(result.error || 'No matching account found');
        }
      }
    } catch {
      setError('Failed to connect. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-md"
    >
      <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 rounded-2xl mb-4" style={{ backgroundColor: `${color}1a` }}>
             {icon || <LogIn size={32} style={{ color }} />}
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">{title}</h2>
          <p className="text-sm text-white/50 mt-1">{subtitle}</p>
        </div>

        {type === 'lovers' && (
          <div className="flex p-1 bg-white/5 rounded-xl mb-8">
            <button
              type="button"
              onClick={() => { setTab('emails'); setError(null); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${tab === 'emails' ? 'text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
              style={tab === 'emails' ? { backgroundColor: color } : {}}
            >
              <Mail size={16} />
              Dual Email
            </button>
            <button
              type="button"
              onClick={() => { setTab('key'); setError(null); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${tab === 'key' ? 'text-white shadow-lg' : 'text-white/40 hover:text-white/60'}`}
              style={tab === 'key' ? { backgroundColor: color } : {}}
            >
              <Key size={16} />
              Secret Key
            </button>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="email"
              value={email1}
              onChange={(e) => setEmail1(e.target.value)}
              placeholder={type === 'organizations' ? "Work Email" : "Your email"}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none transition-all font-medium"
              style={{ caretColor: color }}
              onFocus={(e) => e.target.style.borderColor = color}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              required
            />
          </div>

          {tab === 'emails' ? (
            <div className="relative">
              <Heart size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="email"
                value={email2}
                onChange={(e) => setEmail2(e.target.value)}
                placeholder="Your lover's email"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none transition-all font-medium"
                style={{ caretColor: color }}
                onFocus={(e) => e.target.style.borderColor = color}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                required
              />
            </div>
          ) : (
            <div className="relative">
              <Key size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="password"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="Secret Key"
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none transition-all font-mono"
                style={{ caretColor: color }}
                onFocus={(e) => e.target.style.borderColor = color}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
            </div>
          )}

          {error && (
            <p className="text-red-500 text-sm text-center font-semibold bg-red-500/10 py-2 rounded-lg border border-red-500/20">
              {error}
            </p>
          )}

          <motion.button
            type="submit"
            disabled={isLoading}
            className="w-full text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] shadow-xl"
            style={{ backgroundColor: color, boxShadow: `0 10px 30px ${color}33` }}
            whileHover={{ scale: 1.01 }}
          >
            {isLoading ? <Sparkles size={20} className="animate-spin" /> : <>Login to Workspace <ArrowRight size={20} /></>}
          </motion.button>
        </form>

        <div className="h-px bg-white/5 my-8" />

        <div className="text-center">
          <p className="text-white/40 text-xs font-bold uppercase tracking-[0.2em] mb-4">New here?</p>
          <button 
            onClick={onRegister} 
            className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-4 rounded-2xl transition-all uppercase tracking-widest text-sm"
          >
            {registerText}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
