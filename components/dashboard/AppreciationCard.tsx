'use client';

import { motion } from 'framer-motion';
import { Heart, Trash2 } from 'lucide-react';
import { Appreciation } from '@/lib/types';
import { CATEGORY_INFO, Category } from '@/data/catalogue';

interface AppreciationCardProps {
  appreciation: Appreciation;
  index: number;
  onDelete: (id: string, userId: string) => void;
  userId: string;
  primaryColor?: string;
  icon?: React.ReactNode;
}

export function AppreciationCard({ 
  appreciation, 
  index, 
  onDelete, 
  userId,
  primaryColor = '#E91E63',
  icon 
}: AppreciationCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ 
        delay: index * 0.05, 
        duration: 0.5,
        ease: [0.23, 1, 0.32, 1] 
      }}
      className="group relative bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 md:p-8 transition-all hover:bg-[#111] hover:border-white/10 hover:shadow-2xl hover:shadow-white/5"
    >
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1 space-y-6">
          {/* Content */}
          <blockquote className="text-xl md:text-2xl text-white font-medium italic leading-relaxed">
            &ldquo;{appreciation.content}&rdquo;
          </blockquote>

          {/* Image */}
          {appreciation.image_url && (
            <div className="rounded-2xl overflow-hidden border border-white/5 aspect-video relative group/img max-w-lg">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity z-10" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={appreciation.image_url}
                    alt="Love memory"
                    className="w-full h-full object-cover grayscale-[0.3] group-hover/img:grayscale-0 transition-all duration-700"
                />
            </div>
          )}

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-6 pt-2">
            <div className="flex items-center gap-1 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} className="transition-colors">
                  {i < (appreciation.rating || 0) ? (
                    icon || <Heart size={14} fill={primaryColor} style={{ color: primaryColor }} />
                  ) : (
                    <Heart size={14} className="text-white/10" />
                  )}
                </div>
              ))}
            </div>

            {appreciation.category && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10 text-[10px] font-bold uppercase tracking-widest text-white/50">
                <span>{CATEGORY_INFO[appreciation.category as Category]?.emoji}</span>
                <span>{CATEGORY_INFO[appreciation.category as Category]?.label || appreciation.category}</span>
              </div>
            )}
            
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/20 ml-auto pt-1">
                {new Date(appreciation.created_at!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Delete Action */}
        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: '#450a0a', color: '#f87171' }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onDelete(appreciation.id, userId)}
          className="opacity-0 group-hover:opacity-100 p-3 rounded-2xl bg-white/5 text-white/20 transition-all duration-300 shadow-xl"
          title="Delete note"
        >
          <Trash2 size={16} />
        </motion.button>
      </div>

      {/* Decorative Glow */}
      <div 
        className="absolute top-0 right-0 w-24 h-24 blur-3xl transition-all duration-700 rounded-full opacity-0 group-hover:opacity-10" 
        style={{ backgroundColor: primaryColor }}
      />
    </motion.div>
  );
}
