'use client';

import { motion } from 'framer-motion';
import { Heart, Sparkles, ArrowRight } from 'lucide-react';

interface WelcomeModeProps {
  onStart: () => void;
}

export function WelcomeMode({ onStart }: WelcomeModeProps) {
  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center text-center max-w-2xl px-4"
    >
      {/* Pulsing heart */}
      <motion.div
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="mb-8 drop-shadow-[0_0_30px_rgba(233,30,99,0.4)]"
      >
        <Heart size={72} fill="#E91E63" color="#E91E63" />
      </motion.div>

      <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-6 tracking-tighter text-white">
        Welcome to <span className="text-rose-500">AppreciateYourLover</span>
      </h1>

      <p className="text-lg md:text-xl text-white/70 leading-relaxed mb-10 max-w-lg mx-auto font-medium">
        Create beautiful collections of things you appreciate about your lover
        and send them as a heart-warming surprise 💝
      </p>

      <motion.button
        onClick={onStart}
        className="flex items-center gap-3 px-10 py-5 bg-rose-600 hover:bg-rose-700 text-white font-black text-xl rounded-full shadow-[0_4px_24px_rgba(233,30,99,0.35)] hover:shadow-[0_6px_32px_rgba(233,30,99,0.5)] transition-all cursor-pointer tracking-wide"
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.97 }}
      >
        <Sparkles size={22} className="text-white/90" />
        START CREATING
        <ArrowRight size={22} className="text-white/90" />
      </motion.button>
    </motion.div>
  );
}
