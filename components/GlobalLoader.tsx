'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface GlobalLoaderProps {
  onComplete: () => void;
  color?: string;
  icon?: React.ReactNode;
}

export function GlobalLoader({ onComplete, color = '#E91E63', icon }: GlobalLoaderProps) {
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
        className="mb-1"
        style={{ filter: `drop-shadow(0 0 24px ${color}80)` }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        {icon || <Heart size={48} style={{ color }} fill="currentColor" />}
      </motion.div>

      {/* Percentage number */}
      <div className="flex items-baseline gap-1 font-inter">
        <span className="text-9xl md:text-[140px] font-bold text-white tracking-tighter leading-none tabular-nums">
            {percentage}
        </span>
        <span className="text-4xl md:text-5xl font-bold tabular-nums" style={{ color }}>%</span>
      </div>

      {/* Progress track */}
      <div className="w-60 h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ width: `${percentage}%`, backgroundColor: color }}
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
