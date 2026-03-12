'use client';

import { motion } from 'framer-motion';
import { Users, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

interface OrganizationWelcomeModeProps {
  onStart: () => void;
}

export function OrganizationWelcomeMode({ onStart }: OrganizationWelcomeModeProps) {
  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center text-center max-w-2xl px-4"
    >
      {/* Pulsing icon */}
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="mb-8 drop-shadow-[0_0_30px_rgba(59,130,246,0.4)]"
      >
        <Users size={72} fill="#3B82F6" color="#3B82F6" />
      </motion.div>

      <h1 className="text-4xl md:text-5xl lg:text-5xl font-black leading-tight mb-6 tracking-tighter text-white">
        Elevate Your <span className="text-blue-500">Company Culture</span>
      </h1>

      <p className="text-lg md:text-xl text-white/70 leading-relaxed mb-6 max-w-lg mx-auto font-medium">
        Foster a culture of gratitude and recognition. Empower your team to celebrate small wins and build lasting professional bonds.
      </p>

      <div className="flex items-center gap-6 mb-10 text-white/50 text-sm font-semibold uppercase tracking-widest">
        <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-blue-500" />
            Secure
        </div>
        <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-blue-500" />
            Private
        </div>
        <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-blue-500" />
            Scalable
        </div>
      </div>

      <motion.button
        onClick={onStart}
        className="flex items-center gap-3 px-10 py-5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xl rounded-full shadow-[0_4px_24px_rgba(59,130,246,0.35)] hover:shadow-[0_6px_32px_rgba(59,130,246,0.5)] transition-all cursor-pointer tracking-wide"
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.97 }}
      >
        <Sparkles size={22} className="text-white/90" />
        GET STARTED
        <ArrowRight size={22} className="text-white/90" />
      </motion.button>
    </motion.div>
  );
}
