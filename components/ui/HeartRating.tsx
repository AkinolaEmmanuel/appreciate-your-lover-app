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
    <div className="heart-rating-row">
      {Array.from({ length: max }, (_, i) => (
        <motion.button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          whileHover={{ scale: 1.25 }}
          whileTap={{ scale: 0.9 }}
          className="heart-button"
        >
          <Heart
            size={22}
            fill={i < value ? '#E91E63' : 'transparent'}
            color={i < value ? '#E91E63' : '#333333'}
          />
        </motion.button>
      ))}
    </div>
  );
}
