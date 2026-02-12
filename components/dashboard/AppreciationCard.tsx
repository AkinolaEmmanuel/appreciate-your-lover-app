'use client';

import { motion } from 'framer-motion';
import { Heart, X } from 'lucide-react';
import { Appreciation } from '@/app/actions/appreciations';
import { CATEGORY_INFO, Category } from '@/data/catalogue';

interface AppreciationCardProps {
  appreciation: Appreciation;
  index: number;
  onDelete: (id: string, userId: string) => void;
  userId: string;
}

export function AppreciationCard({ appreciation, index, onDelete, userId }: AppreciationCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="appreciation-card"
    >
      <div className="appreciation-card-inner">
        <div className="appreciation-card-content">
          <p className="appreciation-text">{appreciation.content}</p>
          {appreciation.image_url && (
            <div className="appreciation-image-wrapper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={appreciation.image_url}
                alt="Love note image"
                className="appreciation-image"
              />
            </div>
          )}
          <div className="appreciation-meta">
            <div className="appreciation-hearts">
              {Array.from({ length: appreciation.rating || 0 }, (_, i) => (
                <Heart key={i} size={11} fill="#E91E63" color="#E91E63" />
              ))}
            </div>
            {appreciation.category && (
              <span className="badge">
                {CATEGORY_INFO[appreciation.category as Category]?.emoji}{' '}
                {CATEGORY_INFO[appreciation.category as Category]?.label || appreciation.category}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => onDelete(appreciation.id, userId)}
          className="btn-ghost appreciation-delete"
        >
          <X size={14} />
        </button>
      </div>
    </motion.div>
  );
}
