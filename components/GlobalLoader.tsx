'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface GlobalLoaderProps {
  onComplete: () => void;
}

export function GlobalLoader({ onComplete }: GlobalLoaderProps) {
  const [percentage, setPercentage] = useState(0);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setPercentage((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsFading(true);
          setTimeout(onComplete, 800);
          return 100;
        }
        const increment = prev < 30 ? 1 : prev < 60 ? 2 : prev < 85 ? 3 : 4;
        return Math.min(prev + increment, 100);
      });
    }, 40);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black gap-6"
      animate={{ opacity: isFading ? 0 : 1 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
    >
      {/* Pulsing heart icon */}
      <motion.div
        className="mb-1 filter drop-shadow-[0_0_24px_rgba(233,30,99,0.5)]"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Heart size={48} className="text-[#E91E63]" fill="currentColor" />
      </motion.div>

      {/* Percentage number */}
      <div className="flex items-baseline gap-1 font-inter">
        <span className="text-9xl md:text-[140px] font-black text-white tracking-tighter leading-none tabular-nums">
            {percentage}
        </span>
        <span className="text-4xl md:text-5xl font-black text-[#E91E63]">%</span>
      </div>

      {/* Progress track */}
      <div className="w-60 h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-[#E91E63] rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Tagline */}
      <motion.p
        className="text-xs text-white/40 font-bold uppercase tracking-[0.3em]"
        initial={{ opacity: 0 }}
        animate={{ opacity: percentage > 10 ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      >
        Connecting...
      </motion.p>
    </motion.div>
  );
}
