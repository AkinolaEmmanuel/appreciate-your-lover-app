'use client';

import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';

interface FallingHeartData {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  opacity: number;
  swayAmount: number;
}

export function FallingHearts() {
  const [hearts, setHearts] = useState<FallingHeartData[]>([]);

  useEffect(() => {
    const generated: FallingHeartData[] = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 10 + Math.random() * 22,
      delay: Math.random() * 8,
      duration: 6 + Math.random() * 8,
      opacity: 0.06 + Math.random() * 0.18,
      swayAmount: 20 + Math.random() * 40,
    }));
    // eslint-disable-next-line
    setHearts(generated);
  }, []);

  if (hearts.length === 0) return null;

  return (
    <div className="falling-hearts-container">
      {hearts.map((heart) => (
        <div
          key={heart.id}
          className="falling-heart-wrapper"
          style={{
            left: `${heart.left}%`,
            animationDelay: `${heart.delay}s`,
            animationDuration: `${heart.duration}s`,
          }}
        >
          <Heart
            size={heart.size}
            fill="#E91E63"
            color="#E91E63"
            style={{ opacity: heart.opacity }}
            className="falling-heart-icon"
          />
        </div>
      ))}
    </div>
  );
}
