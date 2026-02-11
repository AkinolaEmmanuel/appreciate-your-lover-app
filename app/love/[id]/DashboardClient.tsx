'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Send, Sparkles, Plus, X, Clock, Check,
  ChevronRight, Copy, LogOut, Lightbulb, AlertCircle,
  ImagePlus, Trash2, MessageCircleHeart, Calendar
} from 'lucide-react';
import { User } from '@/lib/supabase';
import { Appreciation } from '@/app/actions/appreciations';
import { IDEAS_CATALOGUE, CATEGORY_INFO, Category, AppreciationIdea, searchIdeas } from '@/data/catalogue';
import { useDashboardStore } from '@/store/dashboardStore';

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
    <div className="heart-rating-row">
      {Array.from({ length: max }, (_, i) => (
        <motion.button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          whileHover={{ scale: 1.25 }}
          whileTap={{ scale: 0.9 }}
          className="heart-button"
        >
          <Heart
            size={22}
            fill={i < value ? '#E91E63' : 'transparent'}
            color={i < value ? '#E91E63' : '#333333'}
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

export function DashboardClient({ user, initialAppreciations }: DashboardClientProps) {
  const {
    appreciations,
    returnMessages,
    loadingReturnMessages,
    isAddingOpen,
    isIdeasOpen,
    draftContent,
    draftRating,
    draftImage,
    draftImagePreview,
    isSaving,
    isUploading,
    isSending,
    sendStatus,
    setAppreciations,
    toggleAdding,
    toggleIdeas,
    setDraft,
    setDraftImage,
    resetDraft,
    addAppreciation,
    removeAppreciation,
    fetchReturnMessages,
    sendLoveNotes,
    clearSendStatus
  } = useDashboardStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const [sendMode, setSendMode] = useState<'now' | 'valentine' | null>(null);

  // Initialize store with initial data
  useEffect(() => {
    setAppreciations(initialAppreciations);
    fetchReturnMessages(user.id);
  }, [user.id, initialAppreciations, setAppreciations, fetchReturnMessages]);

  // Calculate total rating
  const totalRating = appreciations.reduce((sum, a) => sum + (a.rating || 0), 0);
  const avgRating = appreciations.length > 0 ? (totalRating / appreciations.length).toFixed(1) : '0';

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Only JPEG, PNG, GIF, and WebP images are allowed');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File is too large. Maximum size is 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => setDraftImage(file, ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setDraftImage(null, null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleStealIdea = (idea: AppreciationIdea) => {
    setDraft({ content: idea.text, category: idea.category });
    toggleIdeas(false);
    toggleAdding(true);
  };

  const copyLink = async () => {
    const link = `${window.location.origin}/love/${user.id}`;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = () => {
    if (!sendMode) return;
    sendLoveNotes(user.id, sendMode, user.lover_email, user.lover_name);
  };

  return (
    <div className="dashboard-page">
      {/* Header */}
      <header className="dashboard-header">
        <div className="dashboard-header-inner">
          <div className="dashboard-header-left">
            <Heart size={22} fill="#E91E63" color="#E91E63" />
            <div>
              <h1 className="dashboard-header-title">{user.sender_name}&apos;s Love Notes</h1>
              <p className="dashboard-header-subtitle">For {user.lover_name} 💕</p>
            </div>
          </div>
          <div className="dashboard-header-right">
            <button onClick={copyLink} className="btn-ghost dashboard-share-btn">
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? 'Copied!' : 'Share'}</span>
            </button>
            <a href="/" className="btn-ghost dashboard-logout-btn"><LogOut size={18} /></a>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="dashboard-main">
        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="dashboard-stats"
        >
          <div className="dashboard-stats-text">
            <h2 className="dashboard-greeting">Hey {user.sender_name}! 👋</h2>
            <p className="dashboard-greeting-sub">
              Write down everything you appreciate about {user.lover_name}!
            </p>
          </div>
          <div className="dashboard-stats-numbers">
            <div className="stat-item">
              <p className="stat-number stat-rose">{appreciations.length}</p>
              <p className="stat-label">Love Notes</p>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <p className="stat-number stat-pink">{avgRating}</p>
              <p className="stat-label">Avg Rating</p>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="dashboard-actions">
          <motion.button
            onClick={() => toggleAdding(true)}
            className="hero-cta"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Plus size={18} />
            Add Appreciation
          </motion.button>
          <motion.button
            onClick={() => toggleIdeas(true)}
            className="btn-secondary dashboard-idea-btn"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Lightbulb size={18} />
            Steal an Idea
          </motion.button>
        </div>

        {/* Add Form */}
        <AnimatePresence>
          {isAddingOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="add-form-wrapper"
            >
              <div className="add-form-card">
                <div className="add-form-top">
                  <h3 className="add-form-title">New Appreciation</h3>
                  <button onClick={() => toggleAdding(false)} className="btn-ghost add-form-close">
                    <X size={18} />
                  </button>
                </div>

                <textarea
                  value={draftContent}
                  onChange={(e) => setDraft({ content: e.target.value })}
                  placeholder="I appreciate you because..."
                  className="input add-form-textarea"
                />

                <div className="add-form-rating">
                  <label className="label">How much do you love this? 💕</label>
                  <HeartRating value={draftRating} onChange={(r) => setDraft({ rating: r })} />
                </div>

                {/* Image Upload */}
                <div className="add-form-image">
                  <label className="label">Add a photo (optional) 📸</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={handleImageSelect}
                    className="hidden-file-input"
                    id="image-upload"
                  />
                  {!draftImagePreview ? (
                    <label htmlFor="image-upload" className="image-upload-trigger">
                      <ImagePlus size={22} />
                      <span>Choose an image</span>
                    </label>
                  ) : (
                    <div className="image-preview-wrapper">
                      <img src={draftImagePreview} alt="Preview" className="image-preview" />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="image-remove-btn"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                <div className="add-form-actions">
                  <motion.button
                    onClick={() => addAppreciation(user.id)}
                    disabled={!draftContent.trim() || isSaving || isUploading}
                    className="hero-cta"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isSaving || isUploading ? <Sparkles size={18} className="animate-spin" /> : <Plus size={18} />}
                    {isUploading ? 'Uploading...' : 'Save'}
                  </motion.button>
                  <button onClick={() => toggleAdding(false)} className="btn-ghost">
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Appreciations List */}
        <div className="appreciations-list">
          {appreciations.length === 0 ? (
            <div className="empty-state">
              <Heart size={44} color="#333333" className="empty-heart" />
              <p className="empty-title">No love notes yet</p>
              <p className="empty-subtitle">
                Start adding things you appreciate about {user.lover_name}!
              </p>
            </div>
          ) : (
            appreciations.map((appreciation, index) => (
              <motion.div
                key={appreciation.id}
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
                    onClick={() => removeAppreciation(appreciation.id, user.id)}
                    className="btn-ghost appreciation-delete"
                  >
                    <X size={14} />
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
            className="send-section"
          >
            <div className="send-section-header">
              <Send size={20} color="#E91E63" />
              <h3 className="send-title">Send to {user.lover_name}</h3>
            </div>

            <p className="send-description">
              Ready to share your love notes? Send now or save them for Valentine&apos;s Day!
              <span className="send-recommendation"> We recommend adding more and sending on Feb 14th 💝</span>
            </p>

            <div className="send-buttons">
              <motion.button
                onClick={() => setSendMode('now')}
                className={`send-option ${sendMode === 'now' ? 'send-option-active' : ''}`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Send size={18} />
                Send Now
              </motion.button>
              <motion.button
                onClick={() => setSendMode('valentine')}
                className={`send-option send-option-primary ${sendMode === 'valentine' ? 'send-option-active' : ''}`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Calendar size={18} />
                Schedule for Valentine&apos;s
                <span className="badge badge-gold">Recommended</span>
              </motion.button>
            </div>

            {sendMode && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="send-confirm"
              >
                <p className="send-confirm-text">
                  {sendMode === 'valentine'
                    ? `We'll send an email to ${user.lover_email} on February 14th with a special reveal of all your love notes!`
                    : `We'll send an email to ${user.lover_email} right now with a link to view your love notes.`
                  }
                </p>
                <div className="send-confirm-actions">
                  <motion.button
                    onClick={handleSend}
                    disabled={isSending}
                    className="hero-cta"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isSending ? (
                      <Sparkles size={18} className="animate-spin" />
                    ) : (
                      <Check size={18} />
                    )}
                    {isSending ? 'Sending...' : `Confirm ${sendMode === 'valentine' ? 'Schedule' : 'Send'}`}
                  </motion.button>
                  <button onClick={() => { setSendMode(null); clearSendStatus(); }} className="btn-ghost">
                    Cancel
                  </button>
                </div>

                {sendStatus && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`send-status ${sendStatus.type === 'error' ? 'send-status-error' : 'send-status-success'}`}
                  >
                    {sendStatus.type === 'error' ? <AlertCircle size={16} /> : <Check size={16} />}
                    {sendStatus.message}
                  </motion.div>
                )}
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Feature Teaser */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="dashboard-teaser"
        >
          <Clock size={18} />
          <p>Keep adding appreciations year-round and resend next Valentine&apos;s!</p>
        </motion.div>

        {/* Return Messages Section */}
        {!loadingReturnMessages && returnMessages.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="return-messages-section"
          >
            <div className="return-messages-header">
              <MessageCircleHeart size={20} color="#E91E63" />
              <h3 className="return-messages-title">Messages from {user.lover_name}</h3>
            </div>
            <div className="return-messages-list">
              {returnMessages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="return-message-card"
                >
                  <p className="return-message-text">&ldquo;{msg.content}&rdquo;</p>
                  
                  {msg.image_url && (
                    <div className="appreciation-image-wrapper">
                      <img src={msg.image_url} alt="Return love note" className="appreciation-image" />
                    </div>
                  )}

                  <div className="appreciation-meta" style={{ marginTop: '12px' }}>
                     <div className="appreciation-hearts">
                        {Array.from({ length: msg.rating || 0 }, (_, i) => (
                          <Heart key={i} size={14} fill="#E91E63" color="#E91E63" />
                        ))}
                      </div>
                      <p className="return-message-meta">
                        From {user.lover_name} &bull; {new Date(msg.created_at!).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </main>

      {/* Ideas Modal */}
      <AnimatePresence>
        {isIdeasOpen && (
          <IdeasModal
            isOpen={isIdeasOpen}
            onClose={() => toggleIdeas(false)}
            onSelect={handleStealIdea}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
