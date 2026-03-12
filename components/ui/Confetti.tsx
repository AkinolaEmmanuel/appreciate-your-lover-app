'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface ConfettiPiece {
  id: number;
  left: string;
  delay: number;
  color: string;
  size: number;
  duration: number;
  rotate: number;
}

export function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const generated = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: Math.random() * 0.5,
      color: ['#E91E63', '#FF4081', '#FF80AB', '#FFD700', '#FF6B6B', '#FF3366'][Math.floor(Math.random() * 6)],
      size: 6 + Math.random() * 12,
      duration: 3 + Math.random() * 4,
      rotate: Math.random() * 360,
    }));
    setPieces(generated);
  }, []);

  if (pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {pieces.map((c) => (
        <motion.div
          key={c.id}
          initial={{ y: -20, opacity: 1, rotate: c.rotate }}
          animate={{ y: '110vh', rotate: c.rotate + 720, opacity: [1, 1, 0] }}
          transition={{ duration: c.duration, delay: c.delay, ease: 'easeIn' }}
          className="absolute rounded-sm shadow-sm"
          style={{
            left: c.left,
            width: c.size,
            height: c.size,
            background: c.color,
          }}
        />
      ))}
    </div>
  );
}
