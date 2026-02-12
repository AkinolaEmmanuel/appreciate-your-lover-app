'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, X, ChevronRight } from 'lucide-react';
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
      className="modal-overlay"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="ideas-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="ideas-modal-header">
          <div className="ideas-modal-title-row">
            <div className="ideas-modal-title-group">
              <Lightbulb size={22} className="text-yellow-400" />
              <h2 className="ideas-modal-title">Steal an Idea</h2>
            </div>
            <button onClick={onClose} className="btn-ghost ideas-close-btn">
              <X size={20} />
            </button>
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ideas..."
            className="input ideas-search"
          />

          <div className="ideas-categories">
            <button
              onClick={() => setActiveCategory(null)}
              className={`category-pill ${!activeCategory ? 'active' : ''}`}
            >
              All
            </button>
            {Object.entries(CATEGORY_INFO).map(([key, info]) => (
              <button
                key={key}
                onClick={() => setActiveCategory(key as Category)}
                className={`category-pill ${activeCategory === key ? 'active' : ''}`}
              >
                {info.emoji} {info.label}
              </button>
            ))}
          </div>
        </div>

        {/* Ideas List */}
        <div className="ideas-list">
          {filteredIdeas.map((idea) => (
            <motion.button
              key={idea.id}
              onClick={() => onSelect(idea)}
              className="idea-item"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <div className="idea-item-content">
                <p className="idea-text">{idea.text}</p>
                <span className="idea-category">
                  {CATEGORY_INFO[idea.category].emoji} {CATEGORY_INFO[idea.category].label}
                </span>
              </div>
              <ChevronRight size={16} className="idea-arrow" />
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
