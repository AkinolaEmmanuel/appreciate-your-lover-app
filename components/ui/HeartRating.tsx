'use client';

import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface HeartRatingProps {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  activeColor?: string;
  icon?: React.ReactNode;
}

export function HeartRating({ 
  value, 
  onChange, 
  max = 10,
  activeColor = '#E91E63',
  icon
}: HeartRatingProps) {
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
          {icon ? (
            <div style={{ color: i < value ? activeColor : 'rgba(255,255,255,0.1)' }} className="transition-colors">
                 {icon}
            </div>
          ) : (
            <Heart
                size={22}
                fill={i < value ? activeColor : 'transparent'}
                style={{ color: i < value ? activeColor : 'rgba(255,255,255,0.1)' }}
                className={i < value ? 'drop-shadow-[0_0_8px_rgba(233,30,99,0.5)]' : 'group-hover:text-white/30'}
            />
          )}
        </motion.button>
      ))}
    </div>
  );
}
