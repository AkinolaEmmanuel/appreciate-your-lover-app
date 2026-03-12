'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Trash2, Clock } from 'lucide-react';
import { Appreciation } from '@/lib/types';
import { CATEGORY_INFO, Category } from '@/data/catalogue';

interface LiveFeedProps {
  appreciations: Appreciation[];
  onDelete: (id: string) => void;
  optimisticItem?: { content: string; rating: number; category?: string };
}

export function LiveFeed({ appreciations, onDelete, optimisticItem }: LiveFeedProps) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const renderHearts = (rating: number) => {
    return Array.from({ length: 10 }, (_, i) => (
      <Heart
        key={i}
        size={14}
        fill={i < rating ? '#E91E63' : 'transparent'}
        className={i < rating ? 'text-[#E91E63]' : 'text-white/20'}
      />
    ));
  };

  const allItems = optimisticItem
    ? [{ id: 'optimistic', ...optimisticItem, user_id: '', id_alt: '' } as unknown as Appreciation, ...appreciations]
    : appreciations;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <h3 className="text-2xl font-black text-white flex items-center gap-3">
          <Heart size={24} fill="#E91E63" className="text-[#E91E63]" />
          Love Ledger
        </h3>
        <span className="bg-white/5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-white/50 border border-white/5">
            {appreciations.length} Notes Shared
        </span>
      </div>

      {allItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20 bg-white/5 rounded-3xl border-2 border-dashed border-white/10"
        >
          <div className="p-4 bg-rose-500/10 rounded-2xl inline-block mb-6">
             <Heart size={48} className="text-rose-500/40" />
          </div>
          <p className="text-white text-xl font-bold mb-2">
            No love notes yet!
          </p>
          <p className="text-white/40 text-sm max-w-xs mx-auto">
            Start by adding your first appreciation above. Let them know why they are special.
          </p>
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="space-y-4">
            {allItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: index * 0.05, ease: [0.23, 1, 0.32, 1] }}
                layout
                className={`group relative bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl p-6 transition-all shadow-sm ${
                  item.id === 'optimistic' ? 'opacity-50 grayscale' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="flex-1 space-y-4">
                    {/* Category Badge */}
                    {item.category && CATEGORY_INFO[item.category as Category] && (
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-lg border border-white/5 text-[10px] font-bold text-white/60 uppercase tracking-widest">
                        <span>{CATEGORY_INFO[item.category as Category].emoji}</span>
                        <span>{CATEGORY_INFO[item.category as Category].label}</span>
                      </div>
                    )}

                    {/* Content */}
                    <blockquote className="text-lg md:text-xl text-white font-medium leading-relaxed italic">
                      &ldquo;{item.content}&rdquo;
                    </blockquote>

                    {/* Footer Meta */}
                    <div className="flex flex-wrap items-center gap-6 pt-2">
                      {/* Rating */}
                      <div className="flex items-center gap-0.5">
                        {renderHearts(item.rating)}
                      </div>

                      {/* Time */}
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/30">
                        <Clock size={12} />
                        {item.id === 'optimistic' ? 'Sending...' : formatDate(item.created_at)}
                      </div>
                    </div>
                  </div>

                  {/* Delete Button */}
                  {item.id !== 'optimistic' && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => onDelete(item.id)}
                      className="opacity-0 group-hover:opacity-100 p-3 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition-all shadow-lg shadow-red-500/20"
                      title="Delete Note"
                    >
                      <Trash2 size={16} />
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}
