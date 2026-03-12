'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, X, ChevronRight, Search } from 'lucide-react';
import { IDEAS_CATALOGUE, CATEGORY_INFO, Category, AppreciationIdea, searchIdeas } from '@/data/catalogue';

interface IdeasModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (idea: AppreciationIdea) => void;
}

export function IdeasModal({
  isOpen,
  onClose,
  onSelect,
}: IdeasModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);

  const filteredIdeas = searchQuery || activeCategory
    ? searchIdeas(searchQuery, { category: activeCategory || undefined, limit: 30 })
    : IDEAS_CATALOGUE.slice(0, 30);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Section */}
        <div className="p-8 pb-4 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-500/10 rounded-2xl">
                <Lightbulb size={24} className="text-amber-500" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">Steal an Idea</h2>
                <p className="text-xs font-bold text-white/30 uppercase tracking-widest">Inspiration for your notes</p>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-white/40 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for something specific..."
              className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-white placeholder:text-white/20 focus:outline-none focus:border-amber-500/50 transition-all font-medium"
            />
          </div>

          {/* Categoris Scroll */}
          <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${!activeCategory ? 'bg-white text-black border-white' : 'bg-white/5 text-white/40 border-white/5 hover:border-white/10 hover:text-white'}`}
            >
              All
            </button>
            {Object.entries(CATEGORY_INFO).map(([key, info]) => (
              <button
                key={key}
                onClick={() => setActiveCategory(key as Category)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${activeCategory === key ? 'bg-amber-500 text-white border-amber-500' : 'bg-white/5 text-white/40 border-white/5 hover:border-white/10 hover:text-white'}`}
              >
                <span className="mr-2">{info.emoji}</span>
                {info.label}
              </button>
            ))}
          </div>
        </div>

        {/* List Section */}
        <div className="h-[450px] overflow-y-auto px-8 pb-8 space-y-3 custom-scrollbar">
          {filteredIdeas.length > 0 ? (
              filteredIdeas.map((idea, index) => (
                <motion.button
                  key={idea.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  onClick={() => onSelect(idea)}
                  className="w-full group bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl p-5 text-left transition-all flex items-center justify-between gap-4"
                >
                  <div className="flex-1 space-y-2">
                    <p className="text-white font-medium leading-relaxed italic group-hover:text-amber-200 transition-colors">
                      &ldquo;{idea.text}&rdquo;
                    </p>
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-black uppercase tracking-widest text-white/20">
                          {CATEGORY_INFO[idea.category].emoji} {CATEGORY_INFO[idea.category].label}
                       </span>
                    </div>
                  </div>
                  <div className="p-2.5 bg-white/5 rounded-xl text-white/20 group-hover:text-amber-500 group-hover:bg-amber-500/10 transition-all">
                    <ChevronRight size={18} />
                  </div>
                </motion.button>
              ))
          ) : (
             <div className="h-full flex flex-col items-center justify-center opacity-30 text-center space-y-4">
                <Search size={48} />
                <p className="font-black uppercase tracking-widest text-xs">No ideas found for your search</p>
             </div>
          )}
        </div>

        {/* Footer Area */}
        <div className="p-6 bg-white/5 border-t border-white/5 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/10">Inspiration for Love</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
