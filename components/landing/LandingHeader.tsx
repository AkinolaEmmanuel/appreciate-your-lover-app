'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Logo } from '@/components/ui/Logo';

export function LandingHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="w-full px-6 md:px-12 lg:px-16 py-6 lg:py-0">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Logo className='w-28 h-28 md:h-32 md:w-32 lg:w-36 lg:h-36' />
        
        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-10">
          <Link href="/lovers" className="text-base tracking-[0.2em] text-white hover:text-white transition-all">Lovers</Link>
          <Link href="/organizations" className="text-base tracking-[0.2em] text-white hover:text-white transition-all">Organizations</Link>
          <button className="text-base tracking-[0.2em] text-white hover:text-white transition-all">Family</button>
          <button className="bg-white text-black px-8 py-2 rounded-full text-base transition-all shadow-2xl active:scale-95">
            Sign in
          </button>
        </nav>

        {/* Mobile Menu Toggle */}
        <button 
          className="lg:hidden p-2 text-white relative z-50"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Navigation Mesh Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-40 bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center lg:hidden"
          >
            <div className="flex flex-col items-center gap-12 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                 <Link 
                    href="/lovers" 
                    onClick={() => setIsMenuOpen(false)}
                    className="text-3xl tracking-widest hover:text-rose-500 transition-colors"
                 >
                    Lovers
                 </Link>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                 <Link 
                    href="/organizations" 
                    onClick={() => setIsMenuOpen(false)}
                    className="text-3xl tracking-widest hover:text-blue-500 transition-colors"
                 >
                    Organizations
                 </Link>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                 <button className="text-3xl tracking-widest hover:text-emerald-500 transition-colors">
                    Family
                 </button>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                 <button className="bg-white text-black w-64 py-5 rounded-full text-lg tracking-widest shadow-2xl active:scale-95">
                    Sign in
                 </button>
              </motion.div>
            </div>
            
            {/* Decorative Elements */}
            <div className="absolute bottom-20 opacity-20">
                <Logo className="scale-75" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
