'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface Slide {
  id: string;
  title: string;
  header: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  link: string;
}

interface LandingHeroProps {
  currentSlide: Slide;
  onNext: () => void;
  onPrev: () => void;
}

export function LandingHero({ currentSlide, onNext, onPrev }: LandingHeroProps) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center text-center px-8 md:px-12 lg:px-16 pt-6 pb-16 relative group/hero">
      {/* Navigation Arrows */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 md:px-10 pointer-events-none opacity-0 group-hover/hero:opacity-100 transition-opacity">
        <button 
          onClick={onPrev}
          className="p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white/50 hover:text-white transition-all pointer-events-auto backdrop-blur-md"
        >
          <ChevronLeft size={24} />
        </button>
        <button 
          onClick={onNext}
          className="p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white/50 hover:text-white transition-all pointer-events-auto backdrop-blur-md"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      <div className="max-w-6xl w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center space-y-5"
          >
            <div 
              className="inline-flex items-center gap-3 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] mb-8 px-6 py-2.5 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 transition-all shadow-lg"
              style={{ color: currentSlide.color, borderColor: `${currentSlide.color}22` }}
            >
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {currentSlide.icon}
              </motion.div>
            </div>
            
            <h1 className="text-5xl lg:text-6xl">
              Celebrate Every {" "}
              <span 
                className="transition-colors duration-1000 inline-block drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
                style={{ color: currentSlide.color }}
              >
                Grateful Moments<span className='animate-pulse'>.</span>
              </span>
            </h1>
            
            <p className="text-base md:text-xl text-white/50 leading-relaxed mb-12 max-w-xl font-medium tracking-tight">
              {currentSlide.description}
            </p>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 w-full md:w-auto">
              {currentSlide.link === '#' ? (
                <button 
                  onClick={() => {
                    import('sonner').then(({ toast }) => {
                      toast.info(`${currentSlide.title} feature is coming soon! ✨`);
                    });
                  }}
                  className="group relative w-full md:w-auto flex items-center justify-center gap-3 px-10 py-5 rounded-full text-white text-base transition-all hover:scale-105 active:scale-95 shadow-[0_20px_40px_rgba(0,0,0,0.3)] tracking-[0.15em] overflow-hidden"
                  style={{ backgroundColor: currentSlide.color }}
                >
                  <span className="relative z-10">Get Started</span>
                  <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1.5 transition-transform" />
                  <div className="absolute inset-0 bg-black/10 translate-y-full group-hover:translate-y-0 transition-transform" />
                </button>
              ) : (
                <Link 
                  href={currentSlide.link}
                  className="group relative w-full md:w-auto flex items-center justify-center gap-3 px-10 py-5 rounded-full text-white text-base transition-all hover:scale-105 active:scale-95 shadow-[0_20px_40px_rgba(0,0,0,0.3)] uppercase tracking-[0.15em] overflow-hidden"
                  style={{ backgroundColor: currentSlide.color }}
                >
                  <span className="relative z-10">Get Started</span>
                  <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1.5 transition-transform" />
                  <div className="absolute inset-0 bg-black/10 translate-y-full group-hover:translate-y-0 transition-transform" />
                </Link>
              )}
              
              <Link 
                href={`/category/${currentSlide.id}`}
                className="w-full md:w-auto px-10 py-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white text-base backdrop-blur-md transition-all tracking-[0.15em] hover:border-white/20 active:scale-95 flex items-center justify-center"
              >
                Learn More
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
