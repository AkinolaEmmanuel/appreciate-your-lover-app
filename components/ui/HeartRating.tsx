'use client';

import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface HeartRatingProps {
  value: number;
  onChange: (v: number) => void;
  max?: number;
}

export function HeartRating({ value, onChange, max = 10 }: HeartRatingProps) {
  return (
    <div className="flex items-center gap-1.5 md:gap-2">
      {Array.from({ length: max }, (_, i) => (
        <motion.button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          whileHover={{ scale: 1.2, y: -2 }}
          whileTap={{ scale: 0.9 }}
          className="group transition-all"
        >
          <Heart
            size={22}
            fill={i < value ? '#E91E63' : 'transparent'}
            className={i < value ? 'text-[#E91E63] drop-shadow-[0_0_8px_rgba(233,30,99,0.5)]' : 'text-white/10 group-hover:text-white/30'}
          />
        </motion.button>
      ))}
    </div>
  );
}
