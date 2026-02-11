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
        // Accelerating count: faster near the end
        const increment = prev < 30 ? 1 : prev < 60 ? 2 : prev < 85 ? 3 : 4;
        return Math.min(prev + increment, 100);
      });
    }, 40);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <motion.div
      className="loader-overlay"
      animate={{ opacity: isFading ? 0 : 1 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
    >
      {/* Pulsing heart icon */}
      <motion.div
        className="loader-heart"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Heart size={48} fill="#E91E63" color="#E91E63" />
      </motion.div>

      {/* Percentage number */}
      <motion.div className="loader-percentage">
        <span className="loader-number">{percentage}</span>
        <span className="loader-percent">%</span>
      </motion.div>

      {/* Progress track */}
      <div className="loader-track">
        <motion.div
          className="loader-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Tagline */}
      <motion.p
        className="loader-tagline"
        initial={{ opacity: 0 }}
        animate={{ opacity: percentage > 10 ? 0.6 : 0 }}
        transition={{ duration: 0.5 }}
      >
        Loading love...
      </motion.p>
    </motion.div>
  );
}
