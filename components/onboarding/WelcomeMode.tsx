'use client';

import { motion } from 'framer-motion';
import { Heart, Sparkles, ArrowRight } from 'lucide-react';

interface WelcomeModeProps {
  onStart: () => void;
}

export function WelcomeMode({ onStart }: WelcomeModeProps) {
  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="hero-section"
    >
      {/* Pulsing heart */}
      <motion.div
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="hero-heart"
      >
        <Heart size={72} fill="#E91E63" color="#E91E63" />
      </motion.div>

      <h1 className="hero-title">
        Welcome to <span className="hero-highlight">Appreciate Your Lover</span>
      </h1>

      <p className="hero-description">
        Create beautiful collections of things you appreciate about your lover
        and send them as a surprise or on Valentine&apos;s Day 💝
      </p>

      <motion.button
        onClick={onStart}
        className="hero-cta"
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.97 }}
      >
        <Sparkles size={20} />
        Get Started
        <ArrowRight size={20} />
      </motion.button>

      <p className="hero-note">
        ✨ No passwords needed • Both of you can access with your emails
      </p>
    </motion.div>
  );
}
