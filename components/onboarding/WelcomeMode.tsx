'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

interface WelcomeModeProps {
  onStart: () => void;
  title: React.ReactNode;
  description: string;
  color: string;
  icon: React.ReactNode;
  buttonText?: string;
  maxWidth?: string;
}

export function WelcomeMode({ 
  onStart, 
  title, 
  description, 
  color, 
  icon, 
  buttonText = "Get Started",
  maxWidth = "max-w-3xl"
}: WelcomeModeProps) {
  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className={`flex flex-col items-center text-center ${maxWidth} px-4`}
    >
      {/* Pulsing Icon */}
      <motion.div
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="mb-8"
        style={{ filter: `drop-shadow(0 0 30px ${color}66)` }}
      >
        {icon}
      </motion.div>

      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 tracking-tighter text-white">
        {title}
      </h1>

      <p className="text-base md:text-lg text-white/50 leading-relaxed mb-10 max-w-xl mx-auto font-medium">
        {description}
      </p>

      <motion.button
        onClick={onStart}
        className="flex items-center gap-3 px-8 py-4 text-white font-semibold text-lg rounded-full shadow-lg transition-all cursor-pointer tracking-wide"
        style={{ backgroundColor: color }}
        whileHover={{ scale: 1.04, y: -2, boxShadow: `0 8px 30px ${color}66` }}
        whileTap={{ scale: 0.97 }}
      >
        <Sparkles size={22} className="text-white/90" />
        {buttonText}
        <ArrowRight size={22} className="text-white/90" />
      </motion.button>
    </motion.div>
  );
}
