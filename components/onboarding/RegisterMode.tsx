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
        // For existing users, the server returns the REAL decrypted key
        // For new users, we use the one we just generated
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
      // Fallback: select text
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
            className="form-container"
        >
            <div className="form-card" style={{ textAlign: 'center', maxWidth: '460px', padding: '40px 32px' }}>
                {/* Icon */}
                <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'center' }}>
                    <div style={{ padding: '16px', background: 'rgba(233, 30, 99, 0.1)', borderRadius: '50%' }}>
                        <Sparkles size={36} color="#E91E63" />
                    </div>
                </div>
                
                {/* Title */}
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                  Your Secret Key
                </h2>
                <p style={{ color: '#999', fontSize: '14px', lineHeight: 1.6, marginBottom: '28px' }}>
                    Save this key somewhere safe. You&apos;ll need it every time you log in.
                    <br />
                    <strong style={{ color: '#ccc' }}>Without it, your notes cannot be read.</strong>
                </p>

                {/* Key Display */}
                <div style={{
                  background: 'rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '20px 16px',
                  marginBottom: '16px',
                  position: 'relative',
                }}>
                    <p 
                      id="secret-key-text"
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '18px',
                        color: '#E91E63',
                        wordBreak: 'break-all',
                        userSelect: 'all',
                        lineHeight: 1.5,
                        margin: 0,
                      }}
                    >
                      {generatedKey}
                    </p>
                </div>

                {/* Copy Button */}
                <button 
                    onClick={copyKey}
                    style={{
                      width: '100%',
                      padding: '14px',
                      background: keyCopied ? 'rgba(76, 175, 80, 0.15)' : 'rgba(255,255,255,0.06)',
                      border: keyCopied ? '1px solid rgba(76, 175, 80, 0.3)' : '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '10px',
                      color: keyCopied ? '#4CAF50' : '#fff',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      marginBottom: '28px',
                      transition: 'all 0.2s',
                    }}
                >
                    {keyCopied ? <Check size={18} /> : <Copy size={18} />}
                    {keyCopied ? 'Copied!' : 'Copy Secret Key'}
                </button>

                {/* Continue Button */}
                <button
                    onClick={handleContinue}
                    className="hero-cta"
                    style={{ width: '100%', justifyContent: 'center' }}
                >
                    I&apos;ve Saved It — Go to Login
                    <ArrowRight size={18} />
                </button>

                <p style={{ color: '#666', fontSize: '12px', marginTop: '16px' }}>
                    Lost your key? You can recover it via email login.
                </p>
            </div>
        </motion.div>
      );
  }

  return (
    <motion.div
      key="register"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="form-container"
    >
      <div className="form-card">
        <div className="form-header">
          <Heart size={36} fill="#E91E63" color="#E91E63" />
          <h2 className="form-title">Create Your Love Link</h2>
          <p className="form-subtitle">One account for both of you 💕</p>
        </div>

        <form onSubmit={handleRegister} className="form-body">
          {/* Your Info */}
          <div className="form-section">
            <p className="form-section-label">About You</p>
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
          <div className="form-section">
            <p className="form-section-label">About Your Lover</p>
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
