'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Send, Lightbulb } from 'lucide-react';
import { AppreciationIdea, CATEGORY_INFO } from '@/data/catalogue';

interface EntryCardProps {
  onSave: (content: string, rating: number, category?: string) => void;
  onOpenIdeaPicker: () => void;
  selectedIdea: AppreciationIdea | null;
  isSubmitting: boolean;
}

export function EntryCard({ onSave, onOpenIdeaPicker, selectedIdea, isSubmitting }: EntryCardProps) {
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(7);
  const [category, setCategory] = useState<string | undefined>();

  // When an idea is selected, populate the form
  const handleIdeaSelected = (idea: AppreciationIdea) => {
    setContent(idea.text);
    setCategory(idea.category);
  };

  // Watch for selectedIdea changes
  if (selectedIdea && content !== selectedIdea.text && !content.includes(selectedIdea.text)) {
    handleIdeaSelected(selectedIdea);
  }

  const handleSubmit = () => {
    if (!content.trim()) return;
    onSave(content, rating, category);
    setContent('');
    setRating(7);
    setCategory(undefined);
  };

  const hearts = Array.from({ length: 10 }, (_, i) => i + 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="love-card p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-[var(--wine)] flex items-center gap-2">
          <Heart size={20} fill="var(--rose)" className="text-[var(--rose)]" />
          New Love Note
        </h3>
        <button
          onClick={onOpenIdeaPicker}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[var(--wine-light)] to-[var(--rose)] text-white text-sm font-medium hover:shadow-lg transition-all"
        >
          <Lightbulb size={16} />
          Steal an Idea
        </button>
      </div>

      {/* Text Area */}
      <div className="relative mb-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write something you appreciate about your lover..."
          className="w-full h-32 p-4 rounded-2xl border-2 border-[var(--pink)] focus:border-[var(--rose)] bg-[var(--cream)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] resize-none"
        />
        {category && (
          <div className="absolute bottom-4 left-4">
            <span className="text-xs bg-white px-3 py-1 rounded-full border border-[var(--pink)] text-[var(--text-secondary)]">
              {CATEGORY_INFO[category as keyof typeof CATEGORY_INFO]?.emoji}{' '}
              {CATEGORY_INFO[category as keyof typeof CATEGORY_INFO]?.label}
            </span>
          </div>
        )}
      </div>

      {/* Heart Rating */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-3">
          How much do you love this? ({rating}/10)
        </label>
        <div className="flex items-center gap-1">
          {hearts.map((value) => (
            <motion.button
              key={value}
              onClick={() => setRating(value)}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              className="p-1"
            >
              <Heart
                size={28}
                fill={value <= rating ? 'var(--rose)' : 'transparent'}
                className={`transition-colors ${
                  value <= rating ? 'text-[var(--rose)]' : 'text-[var(--pink)]'
                }`}
              />
            </motion.button>
          ))}
        </div>
        <div className="flex justify-between text-xs text-[var(--text-muted)] mt-1 px-1">
          <span>Sweet</span>
          <span>Absolutely Adore!</span>
        </div>
      </div>

      {/* Submit Button */}
      <motion.button
        onClick={handleSubmit}
        disabled={!content.trim() || isSubmitting}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full flex items-center justify-center gap-3 py-4 rounded-xl bg-gradient-to-r from-[var(--wine)] to-[var(--rose)] text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              <Sparkles size={20} />
            </motion.div>
            Saving...
          </>
        ) : (
          <>
            <Send size={20} />
            Save to Love Ledger
          </>
        )}
      </motion.button>
    </motion.div>
  );
}
