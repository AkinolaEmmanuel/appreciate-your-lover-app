'use client';

import { motion } from 'framer-motion';
import { LogIn } from 'lucide-react';
import { SignInForm } from '@/components/auth/SignInForm';

interface LoginModeProps {
  onRegister: () => void;
  type?: 'lovers' | 'organizations';
  title?: string;
  subtitle?: string;
  color?: string;
  icon?: React.ReactNode;
  registerText?: string;
}

export function LoginMode({ 
  onRegister, 
  type = 'lovers',
  title = "Welcome Back",
  subtitle = "Access your secure workspace",
  color = "#E91E63",
  icon,
  registerText = "Create New Account"
}: LoginModeProps) {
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

        <SignInForm area={type} color={color} />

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
