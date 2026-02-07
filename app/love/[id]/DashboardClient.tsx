'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, Send, Sparkles, Plus, X, Clock, Check, 
  ChevronRight, Calendar, Copy, LogOut, Lightbulb 
} from 'lucide-react';
import { User } from '@/lib/supabase';
import { Appreciation, createAppreciation, deleteAppreciation } from '@/app/actions/appreciations';
import { IDEAS_CATALOGUE, CATEGORY_INFO, Category, AppreciationIdea, searchIdeas } from '@/data/catalogue';

interface DashboardClientProps {
  user: User;
  initialAppreciations: Appreciation[];
}

// Heart Rating Component
function HeartRating({ 
  value, 
  onChange, 
  max = 10 
}: { 
  value: number; 
  onChange: (v: number) => void; 
  max?: number;
}) {
  return (
    <div className="flex gap-1 flex-wrap">
      {Array.from({ length: max }, (_, i) => (
        <motion.button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
          className="heart-button"
        >
          <Heart
            size={24}
            fill={i < value ? '#E91E63' : 'transparent'}
            className={i < value ? 'text-rose-500' : 'text-[var(--text-muted)]'}
          />
        </motion.button>
      ))}
    </div>
  );
}

// Ideas Modal Component
function IdeasModal({
  isOpen,
  onClose,
  onSelect,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (idea: AppreciationIdea) => void;
}) {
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
        className="modal-content w-full max-w-2xl max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-[var(--border)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Lightbulb size={24} className="text-yellow-400" />
              <h2 className="text-xl font-bold">Steal an Idea</h2>
            </div>
            <button onClick={onClose} className="btn-ghost p-2">
              <X size={20} />
            </button>
          </div>

          {/* Search */}
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ideas..."
            className="input w-full mb-4"
          />

          {/* Categories */}
          <div className="flex gap-2 flex-wrap">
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
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-3">
            {filteredIdeas.map((idea) => (
              <motion.button
                key={idea.id}
                onClick={() => onSelect(idea)}
                className="w-full text-left appreciation-card group"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[var(--text-primary)]">{idea.text}</p>
                    <span className="text-xs text-[var(--text-muted)] mt-1 inline-block">
                      {CATEGORY_INFO[idea.category].emoji} {CATEGORY_INFO[idea.category].label}
                    </span>
                  </div>
                  <ChevronRight size={18} className="text-[var(--text-muted)] group-hover:text-rose-500 transition-colors" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function DashboardClient({ user, initialAppreciations }: DashboardClientProps) {
  const [appreciations, setAppreciations] = useState<Appreciation[]>(initialAppreciations);
  const [isIdeasOpen, setIsIdeasOpen] = useState(false);
  const [newText, setNewText] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newCategory, setNewCategory] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sendMode, setSendMode] = useState<'now' | 'valentine' | null>(null);

  // Calculate total rating
  const totalRating = appreciations.reduce((sum, a) => sum + (a.rating || 0), 0);
  const avgRating = appreciations.length > 0 ? (totalRating / appreciations.length).toFixed(1) : '0';

  const handleAddAppreciation = useCallback(async () => {
    if (!newText.trim()) return;
    setIsSaving(true);

    try {
      const result = await createAppreciation({
        userId: user.id,
        content: newText.trim(),
        rating: newRating,
        category: newCategory || undefined,
      });

      if (result.success && result.appreciation) {
        setAppreciations((prev) => [result.appreciation!, ...prev]);
        setNewText('');
        setNewRating(5);
        setNewCategory('');
        setIsAdding(false);
      }
    } catch (error) {
      console.error('Error adding appreciation:', error);
    } finally {
      setIsSaving(false);
    }
  }, [newText, newRating, newCategory, user.id]);

  const handleDelete = useCallback(async (id: string) => {
    setAppreciations((prev) => prev.filter((a) => a.id !== id));
    await deleteAppreciation({ id, userId: user.id });
  }, [user.id]);

  const handleStealIdea = (idea: AppreciationIdea) => {
    setNewText(idea.text);
    setNewCategory(idea.category);
    setIsIdeasOpen(false);
    setIsAdding(true);
  };

  const copyLink = async () => {
    const link = `${window.location.origin}/love/${user.id}`;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen relative">
      <div className="bg-animated" />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[var(--bg-dark)]/80 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Heart size={24} fill="#E91E63" className="text-rose-500" />
              <div>
                <h1 className="font-bold text-lg">{user.sender_name}&apos;s Love Notes</h1>
                <p className="text-xs text-[var(--text-muted)]">For {user.lover_name} 💕</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={copyLink} className="btn-ghost flex items-center gap-2 text-sm">
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Share'}
              </button>
              <a href="/" className="btn-ghost p-2"><LogOut size={18} /></a>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        {/* Stats Banner */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-glow p-6 mb-8"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-bold mb-2">
                Hey {user.sender_name}! 👋
              </h2>
              <p className="text-[var(--text-secondary)]">
                Write down everything you appreciate about {user.lover_name}
              </p>
            </div>
            <div className="flex gap-6 text-center">
              <div>
                <p className="text-3xl font-bold gradient-text">{appreciations.length}</p>
                <p className="text-xs text-[var(--text-muted)]">Love Notes</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-rose-400">{avgRating}</p>
                <p className="text-xs text-[var(--text-muted)]">Avg Rating</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mb-8">
          <motion.button
            onClick={() => setIsAdding(true)}
            className="btn-primary flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus size={20} />
            Add Appreciation
          </motion.button>
          <motion.button
            onClick={() => setIsIdeasOpen(true)}
            className="btn-secondary flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Lightbulb size={20} />
            Steal an Idea
          </motion.button>
        </div>

        {/* Add Form */}
        <AnimatePresence>
          {isAdding && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8"
            >
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">New Appreciation</h3>
                  <button onClick={() => setIsAdding(false)} className="btn-ghost p-2">
                    <X size={18} />
                  </button>
                </div>

                <textarea
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="I appreciate you because..."
                  className="input w-full min-h-[120px] mb-4 resize-none"
                />

                <div className="mb-4">
                  <label className="label">How much do you love this? 💕</label>
                  <HeartRating value={newRating} onChange={setNewRating} />
                </div>

                <div className="flex gap-3">
                  <motion.button
                    onClick={handleAddAppreciation}
                    disabled={!newText.trim() || isSaving}
                    className="btn-primary flex items-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isSaving ? <Sparkles size={18} className="animate-spin" /> : <Plus size={18} />}
                    Save
                  </motion.button>
                  <button onClick={() => setIsAdding(false)} className="btn-ghost">
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Appreciations List */}
        <div className="space-y-4 mb-8">
          {appreciations.length === 0 ? (
            <div className="empty-state">
              <Heart size={48} className="mx-auto text-[var(--text-muted)] mb-4" />
              <p className="text-lg mb-2">No love notes yet</p>
              <p className="text-sm text-[var(--text-muted)]">
                Start adding things you appreciate about {user.lover_name}!
              </p>
            </div>
          ) : (
            appreciations.map((appreciation, index) => (
              <motion.div
                key={appreciation.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="appreciation-card group"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <p className="text-[var(--text-primary)] mb-2">{appreciation.content}</p>
                    <div className="flex items-center gap-3">
                      <div className="flex gap-0.5">
                        {Array.from({ length: appreciation.rating || 0 }, (_, i) => (
                          <Heart key={i} size={12} fill="#E91E63" className="text-rose-500" />
                        ))}
                      </div>
                      {appreciation.category && (
                        <span className="badge">{CATEGORY_INFO[appreciation.category as Category]?.label || appreciation.category}</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(appreciation.id)}
                    className="btn-ghost p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={16} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Send Section */}
        {appreciations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-glow p-6"
          >
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Send size={20} className="text-rose-500" />
              Send to {user.lover_name}
            </h3>
            
            <p className="text-[var(--text-secondary)] mb-6">
              Ready to share your love notes? You can send now or save them for Valentine&apos;s Day! 
              <span className="text-rose-400"> We recommend adding more and sending on Feb 14th 💝</span>
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <motion.button
                onClick={() => setSendMode('now')}
                className="btn-secondary flex-1 flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Send size={18} />
                Send Now
              </motion.button>
              <motion.button
                onClick={() => setSendMode('valentine')}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Calendar size={18} />
                Schedule for Valentine&apos;s
                <span className="badge badge-gold ml-2">Recommended</span>
              </motion.button>
            </div>

            {sendMode && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 bg-[var(--bg-elevated)] rounded-xl"
              >
                <p className="text-sm text-[var(--text-secondary)] mb-4">
                  {sendMode === 'valentine' 
                    ? `We'll send an email to ${user.lover_email} on February 14th with a special reveal of all your love notes!`
                    : `We'll send an email to ${user.lover_email} right now with a link to view your love notes.`
                  }
                </p>
                <div className="flex gap-3">
                  <motion.button
                    className="btn-primary flex items-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Check size={18} />
                    Confirm {sendMode === 'valentine' ? 'Schedule' : 'Send'}
                  </motion.button>
                  <button onClick={() => setSendMode(null)} className="btn-ghost">
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Feature Teaser */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center text-[var(--text-muted)]"
        >
          <Clock size={20} className="mx-auto mb-2" />
          <p className="text-sm">
            Keep adding appreciations year-round and resend next Valentine&apos;s! 
          </p>
        </motion.div>
      </main>

      {/* Ideas Modal */}
      <AnimatePresence>
        {isIdeasOpen && (
          <IdeasModal
            isOpen={isIdeasOpen}
            onClose={() => setIsIdeasOpen(false)}
            onSelect={handleStealIdea}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
