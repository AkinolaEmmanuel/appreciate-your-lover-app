'use client';

import { useState } from 'react';
import { ArrowRight, Mail, Sparkles } from 'lucide-react';
import { requestSignIn } from '@/app/actions/auth';

interface SignInFormProps {
  area: 'lovers' | 'organizations';
  color: string;
  /** Page to return to after signing in. */
  next?: string;
}

export function SignInForm({ area, color, next }: SignInFormProps) {
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const result = await requestSignIn({ email, area, next });
      if (result.success) setSentTo(email.trim());
      else setError(result.error || 'Something went wrong');
    } catch {
      setError('Failed to connect. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (sentTo) {
    return (
      <div role="status" className="text-center space-y-4">
        <p className="text-white font-bold text-lg">Check your email</p>
        <p className="text-white/50 text-sm leading-relaxed break-words">
          If <strong className="text-white">{sentTo}</strong> has an account, a sign-in link is on its way. It lasts 15 minutes.
        </p>
        <button type="button" onClick={() => setSentTo(null)} className="text-white/60 hover:text-white text-sm font-bold underline">
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative">
        <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={area === 'organizations' ? 'Work email' : 'Your email'}
          aria-label="Email"
          autoComplete="email"
          className="w-full bg-white/5 border border-white/10 focus:border-white/40 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none transition-all font-medium"
          required
        />
      </div>

      {error && (
        <p role="alert" className="text-red-500 text-sm text-center font-semibold bg-red-500/10 py-2 rounded-lg border border-red-500/20">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-xl disabled:opacity-50"
        style={{ backgroundColor: color, boxShadow: `0 10px 30px ${color}33` }}
      >
        {isLoading ? <Sparkles size={20} className="animate-spin" /> : <>Email me a sign-in link <ArrowRight size={20} /></>}
      </button>
    </form>
  );
}
