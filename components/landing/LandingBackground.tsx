'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface LandingBackgroundProps {
  currentImage: string;
}

export function LandingBackground({ currentImage }: LandingBackgroundProps) {
  return (
    <div className="absolute inset-0 z-0">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentImage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0 bg-center bg-cover bg-no-repeat"
          style={{ backgroundImage: `url(${currentImage})` }}
        />
      </AnimatePresence>
      {/* Subtle Dark Overlay */}
      <div className="absolute inset-0 bg-black/75 z-10" />
    </div>
  );
}
