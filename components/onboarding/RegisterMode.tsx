'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, User, Mail, Sparkles, ArrowRight, Check, Copy } from 'lucide-react';
import { registerOrRetrieveCouple } from '@/app/actions/register';
import { generateEncryptionKey } from '@/lib/encryption';
import { toast } from 'sonner';

interface RegisterModeProps {
  onGoToLogin?: () => void;
}

interface FormData {
  senderName: string;
  senderEmail: string;
  loverName: string;
  loverEmail: string;
}

export function RegisterMode({ onGoToLogin }: RegisterModeProps) {
  const [formData, setFormData] = useState<FormData>({
    senderName: '',
    senderEmail: '',
    loverName: '',
    loverEmail: '',
  });
  // Form & UI State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Key Management State
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [keyCopied, setKeyCopied] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const encryptionKey = await generateEncryptionKey();

      const result = await registerOrRetrieveCouple({
        ...formData,
        encryptionKey,
      });

      if (result.success && result.coupleId) {
        const keyToShow = result.encryptionKey || encryptionKey;
        setGeneratedKey(keyToShow);
        setShowKeyModal(true);
      } else {
        setError(result.error || 'Something went wrong');
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to connect. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyKey = async () => {
    if (!generatedKey) return;
    try {
      await navigator.clipboard.writeText(generatedKey);
      setKeyCopied(true);
      toast.success('Secret key copied to clipboard!');
    } catch {
      const el = document.getElementById('secret-key-text');
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      toast.info('Please copy the highlighted key manually (Ctrl+C)');
    }
  };

  const handleContinue = () => {
    if (onGoToLogin) {
      onGoToLogin();
    }
  };

  // ── SECRET KEY SCREEN ──
  if (showKeyModal && generatedKey) {
      return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md"
        >
            <div className="bg-[#0a0a0a] border border-white/10 rounded-3XL p-8 md:p-10 shadow-2xl backdrop-blur-xl text-center">
                <div className="flex justify-center mb-8">
                    <div className="p-5 bg-[#e91e63]/10 rounded-full animate-pulse">
                        <Sparkles size={40} className="text-[#e91e63]" />
                    </div>
                </div>
                
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Your Secret Key</h2>
                <p className="text-sm text-white/50 leading-relaxed mb-8">
                    Save this key somewhere safe. You&apos;ll need it every time you log in.
                    <br />
                    <strong className="text-white/80">Without it, your notes cannot be read.</strong>
                </p>

                <div className="bg-black/40 border border-white/5 rounded-2xl p-6 mb-6 relative group overflow-hidden">
                    <div className="absolute inset-0 bg-[#e91e63]/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <p 
                      id="secret-key-text"
                      className="font-mono text-xl text-[#e91e63] break-all select-all leading-normal relative z-10"
                    >
                      {generatedKey}
                    </p>
                </div>

                <button 
                    onClick={copyKey}
                    className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 font-bold text-sm transition-all mb-8 ${keyCopied ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-500' : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'}`}
                >
                    {keyCopied ? <Check size={18} /> : <Copy size={18} />}
                    {keyCopied ? 'Copied to Clipboard!' : 'Copy Secret Key'}
                </button>

                <button
                    onClick={handleContinue}
                    className="w-full bg-[#e91e63] hover:bg-[#e91e63]/80 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest text-sm shadow-xl shadow-[#e91e63]/20"
                >
                    I&apos;ve Saved It — Go to Login
                    <ArrowRight size={20} />
                </button>

                <p className="text-[10px] text-white/30 uppercase tracking-widest mt-6">
                    Lost your key? You can recover it via email login anytime.
                </p>
            </div>
        </motion.div>
      );
  }

  return (
    <motion.div
      key="register"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-lg"
    >
      <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="p-4 bg-[#e91e63]/10 rounded-2xl mb-4">
             <Heart size={32} className="text-[#e91e63]" fill="currentColor" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Create Your Love Link</h2>
          <p className="text-sm text-white/50 mt-1 uppercase tracking-widest font-bold">One account for both of you 💕</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-8">
          {/* Your Info */}
          <div className="space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">About You</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="text"
                    value={formData.senderName}
                    onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
                    placeholder="Your name"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-[#e91e63]-500 transition-all font-medium"
                    required
                  />
                </div>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="email"
                    value={formData.senderEmail}
                    onChange={(e) => setFormData({ ...formData, senderEmail: e.target.value })}
                    placeholder="Your email"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-[#e91e63]-500 transition-all font-medium"
                    required
                  />
                </div>
            </div>
          </div>

          {/* Lover's Info */}
          <div className="space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">About Your Lover</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <Heart size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="text"
                    value={formData.loverName}
                    onChange={(e) => setFormData({ ...formData, loverName: e.target.value })}
                    placeholder="Their name"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-[#e91e63]-500 transition-all font-medium"
                    required
                  />
                </div>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="email"
                    value={formData.loverEmail}
                    onChange={(e) => setFormData({ ...formData, loverEmail: e.target.value })}
                    placeholder="Their email"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-[#e91e63]-500 transition-all font-medium"
                    required
                  />
                </div>
            </div>
          </div>

          {error && (
            <p className="text-[#e91e63]-500 text-sm font-bold text-center bg-[#e91e63]-500/10 py-3 rounded-xl border border-[#e91e63]-500/20">
              {error}
            </p>
          )}

          <motion.button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#e91e63] hover:bg-[#e91e63]/80 disabled:opacity-50 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] shadow-xl shadow-[#e91e63]-900/20 uppercase tracking-widest"
            whileHover={{ scale: 1.01 }}
          >
            {isLoading ? (
              <Sparkles size={20} className="animate-spin" />
            ) : (
              <>
                Create Love Link
                <ArrowRight size={20} />
              </>
            )}
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
}
