'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface FallingHeartData {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  opacity: number;
  swayDistance: number;
}

interface FallingHeartsProps {
  color?: string;
  icon?: React.ReactNode;
}

export function FallingHearts({ color = '#E91E63', icon }: FallingHeartsProps) {
  const [hearts, setHearts] = useState<FallingHeartData[]>([]);

  useEffect(() => {
    const generated: FallingHeartData[] = Array.from({ length: 25 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 10 + Math.random() * 20,
      delay: Math.random() * 10,
      duration: 10 + Math.random() * 10,
      opacity: 0.1 + Math.random() * 0.2,
      swayDistance: (Math.random() - 0.5) * 60,
    }));
    setHearts(generated);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {hearts.map((heart) => (
        <motion.div
          key={heart.id}
          initial={{ top: '-10%', x: 0, rotate: 0, opacity: 0 }}
          animate={{ 
            top: '110%', 
            x: heart.swayDistance,
            rotate: 360,
            opacity: [0, heart.opacity, heart.opacity, 0]
          }}
          transition={{
            duration: heart.duration,
            delay: heart.delay,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute"
          style={{ left: `${heart.left}%` }}
        >
          {icon ? (
            <div style={{ color, width: heart.size, height: heart.size }}>{icon}</div>
          ) : (
            <Heart
              size={heart.size}
              style={{ color }}
              fill="currentColor"
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}
