'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, X, RefreshCw } from 'lucide-react';
import { 
  searchIdeas, 
  getRandomIdeas, 
  AppreciationIdea, 
  Category, 
  CATEGORY_INFO 
} from '@/data/catalogue';

interface IdeaPickerProps {
  onSelectIdea: (idea: AppreciationIdea) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function IdeaPicker({ onSelectIdea, isOpen, onClose }: IdeaPickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [randomIdeas, setRandomIdeas] = useState<AppreciationIdea[]>(() => getRandomIdeas(5));

  // Search results with memoization
  const searchResults = useMemo(() => {
    if (!searchQuery && !selectedCategory) {
      return randomIdeas;
    }
    return searchIdeas(searchQuery, { 
      category: selectedCategory || undefined, 
      limit: 15 
    });
  }, [searchQuery, selectedCategory, randomIdeas]);

  const handleRefreshRandom = useCallback(() => {
    setRandomIdeas(getRandomIdeas(5));
  }, []);

  const handleSelectIdea = useCallback((idea: AppreciationIdea) => {
    onSelectIdea(idea);
    onClose();
    setSearchQuery('');
    setSelectedCategory(null);
  }, [onSelectIdea, onClose]);

  const categories = Object.entries(CATEGORY_INFO) as [Category, typeof CATEGORY_INFO[Category]][];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-3xl w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-6 border-b border-[var(--pink)]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Sparkles className="text-[var(--rose)]" size={24} />
                <h2 className="text-2xl font-bold text-[var(--wine)]">Steal an Idea</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--pink-light)] transition-colors"
              >
                <X size={20} className="text-[var(--text-muted)]" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search 
                size={20} 
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--rose-light)]" 
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for ideas... (e.g., 'cooking', 'smile', 'support')"
                className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-[var(--pink)] focus:border-[var(--rose)] bg-[var(--cream)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                autoFocus
              />
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2 mt-4">
              {categories.map(([key, { label, emoji }]) => (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(selectedCategory === key ? null : key)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedCategory === key
                      ? 'bg-[var(--wine)] text-white'
                      : 'bg-[var(--pink-light)] text-[var(--text-secondary)] hover:bg-[var(--pink)]'
                  }`}
                >
                  {emoji} {label}
                </button>
              ))}
            </div>
          </div>

          {/* Results */}
          <div className="p-6 overflow-y-auto max-h-[50vh]">
            {!searchQuery && !selectedCategory && (
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-[var(--text-muted)]">
                  ✨ Inspiration for you
                </p>
                <button
                  onClick={handleRefreshRandom}
                  className="flex items-center gap-2 text-sm text-[var(--rose)] hover:text-[var(--wine)] transition-colors"
                >
                  <RefreshCw size={14} />
                  Refresh
                </button>
              </div>
            )}

            {searchResults.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-[var(--text-muted)] text-lg">
                  No ideas found. Try a different search!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {searchResults.map((idea, index) => (
                  <motion.button
                    key={idea.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => handleSelectIdea(idea)}
                    className="w-full text-left p-4 rounded-xl border-2 border-[var(--pink-light)] hover:border-[var(--rose)] hover:bg-[var(--cream)] transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-xl">
                        {CATEGORY_INFO[idea.category].emoji}
                      </span>
                      <div className="flex-1">
                        <p className="text-[var(--text-primary)] group-hover:text-[var(--wine)] transition-colors">
                          &ldquo;{idea.text}&rdquo;
                        </p>
                        <p className="text-xs text-[var(--text-muted)] mt-1">
                          {CATEGORY_INFO[idea.category].label}
                        </p>
                      </div>
                      <span className="text-[var(--rose-light)] group-hover:text-[var(--rose)] transition-colors">
                        +
                      </span>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
