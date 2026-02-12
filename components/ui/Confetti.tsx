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
}

export function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const generated = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: Math.random() * 2,
      color: ['#E91E63', '#FF4081', '#FF80AB', '#FFD700', '#FF6B6B'][Math.floor(Math.random() * 5)],
      size: 8 + Math.random() * 8,
      duration: 3 + Math.random() * 2,
    }));
    // eslint-disable-next-line
    setPieces(generated);
  }, []);

  if (pieces.length === 0) return null;

  return (
    <div className="confetti-container">
      {pieces.map((c) => (
        <motion.div
          key={c.id}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: '100vh', opacity: 0, rotate: 720 }}
          transition={{ duration: c.duration, delay: c.delay, ease: 'linear' }}
          style={{
            position: 'absolute',
            left: c.left,
            width: c.size,
            height: c.size,
            background: c.color,
            borderRadius: '2px',
          }}
        />
      ))}
    </div>
  );
}
