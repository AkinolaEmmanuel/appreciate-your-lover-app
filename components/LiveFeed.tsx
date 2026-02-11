'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Trash2, Clock } from 'lucide-react';
import { Appreciation } from '@/app/actions/appreciations';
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
        fill={i < rating ? 'var(--rose)' : 'transparent'}
        className={i < rating ? 'text-[var(--rose)]' : 'text-[var(--pink)]'}
      />
    ));
  };

  const allItems = optimisticItem
    ? [{ id: 'optimistic', ...optimisticItem, user_id: '' }, ...appreciations]
    : appreciations;

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-[var(--wine)] flex items-center gap-2">
        <Heart size={20} fill="var(--wine)" className="text-[var(--wine)]" />
        Your Love Ledger
        <span className="text-sm font-normal text-[var(--text-muted)]">
          ({appreciations.length} notes)
        </span>
      </h3>

      {allItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 bg-[var(--cream)] rounded-2xl border-2 border-dashed border-[var(--pink)]"
        >
          <Heart size={48} className="mx-auto text-[var(--pink)] mb-4" />
          <p className="text-[var(--text-muted)] text-lg">
            No love notes yet!
          </p>
          <p className="text-[var(--text-muted)] text-sm mt-1">
            Start by adding your first appreciation above ☝️
          </p>
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          {allItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: -100, scale: 0.95 }}
              transition={{ delay: index * 0.05 }}
              layout
              className={`love-card p-5 ${
                item.id === 'optimistic' ? 'opacity-70' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {/* Category Badge */}
                  {item.category && CATEGORY_INFO[item.category as Category] && (
                    <span className="inline-flex items-center gap-1 text-xs bg-[var(--cream)] px-2 py-1 rounded-full border border-[var(--pink)] text-[var(--text-secondary)] mb-2">
                      {CATEGORY_INFO[item.category as Category].emoji}
                      {CATEGORY_INFO[item.category as Category].label}
                    </span>
                  )}

                  {/* Content */}
                  <p className="text-[var(--text-primary)] leading-relaxed">
                    &ldquo;{item.content}&rdquo;
                  </p>

                  {/* Footer */}
                  <div className="flex items-center gap-4 mt-3">
                    {/* Rating */}
                    <div className="flex items-center gap-0.5">
                      {renderHearts(item.rating)}
                    </div>

                    {/* Time */}
                    <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                      <Clock size={12} />
                      {item.id === 'optimistic' ? 'Just now' : formatDate(undefined)}
                    </div>
                  </div>
                </div>

                {/* Delete Button */}
                {item.id !== 'optimistic' && (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => onDelete(item.id)}
                    className="p-2 rounded-full hover:bg-red-50 text-[var(--text-muted)] hover:text-red-500 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </motion.button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      )}
    </div>
  );
}
