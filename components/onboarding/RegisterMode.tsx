'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Heart, User, Mail, Sparkles, ArrowRight } from 'lucide-react';
import { registerOrRetrieveCouple } from '@/app/actions/register';

interface RegisterModeProps {}

interface FormData {
  senderName: string;
  senderEmail: string;
  loverName: string;
  loverEmail: string;
}

export function RegisterMode() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    senderName: '',
    senderEmail: '',
    loverName: '',
    loverEmail: '',
  });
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
