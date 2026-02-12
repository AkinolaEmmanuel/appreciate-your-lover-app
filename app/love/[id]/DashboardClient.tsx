'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Send, Sparkles, Plus, Clock, Check,
  Copy, LogOut, Lightbulb, AlertCircle,
  MessageCircleHeart, Calendar
} from 'lucide-react';
import { toast } from 'sonner';
import { User } from '@/lib/supabase';
import { Appreciation } from '@/app/actions/appreciations';
import { AppreciationIdea } from '@/data/catalogue';
import { useDashboardStore } from '@/store/dashboardStore';
import { useClipboard } from '@/hooks/useClipboard';
import { useAppreciations } from '@/hooks/useAppreciations';
import { useReturnMessages } from '@/hooks/useReturnMessages';
import { AddAppreciationForm } from '@/components/dashboard/AddAppreciationForm';
import { AppreciationCard } from '@/components/dashboard/AppreciationCard';
import { IdeasModal } from '@/components/modals/IdeasModal';
import { calculateStats } from '@/lib/utils';

interface DashboardClientProps {
  user: User;
  initialAppreciations: Appreciation[];
}

export function DashboardClient({ user, initialAppreciations }: DashboardClientProps) {
  // UI State from store
  const {
    isAddingOpen,
    isIdeasOpen,
    isSending,
    sendStatus,
    toggleAdding,
    toggleIdeas,
    setDraft,
    sendLoveNotes,
    clearSendStatus
  } = useDashboardStore();

  // Data State from React Query Hook
  const {
    appreciations,
    addAppreciation,
    removeAppreciation,
    isAdding
  } = useAppreciations(user.id, initialAppreciations);

  const { returnMessages, isLoading: loadingReturnMessages } = useReturnMessages(user.id);

  const { copied, copy } = useClipboard();
  const [sendMode, setSendMode] = useState<'now' | 'valentine' | null>(null);

  // Calculate stats
  const { avgRating } = calculateStats(appreciations);

  const handleStealIdea = (idea: AppreciationIdea) => {
    setDraft({ content: idea.text, category: idea.category });
    toggleIdeas(false);
    toggleAdding(true);
  };

  const copyLink = () => {
    copy(`${window.location.origin}/love/${user.id}`);
    toast.success('Link copied to clipboard! 📋');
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
            <Link href="/" className="btn-ghost dashboard-logout-btn"><LogOut size={18} /></Link>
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

        {/* Add Form Component */}
        <AnimatePresence>
          {isAddingOpen && (
            <AddAppreciationForm
              userId={user.id}
              onAdd={addAppreciation}
              isSubmitting={isAdding}
            />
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
              <AppreciationCard
                key={appreciation.id}
                appreciation={appreciation}
                index={index}
                onDelete={(id) => removeAppreciation(id)}
                userId={user.id}
              />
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
                {sendStatus?.type !== 'success' && (
                  <>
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
                  </>
                )}

                {sendStatus && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`send-status ${sendStatus.type === 'error' ? 'send-status-error' : 'send-status-success'}`}
                  >
                    {sendStatus.type === 'error' ? <AlertCircle size={16} /> : <Check size={16} />}
                    <div style={{ flex: 1 }}>{sendStatus.message}</div>
                    {sendStatus.type === 'success' && (
                      <button 
                        onClick={() => { setSendMode(null); clearSendStatus(); }} 
                        className="btn-ghost btn-sm"
                        style={{ marginLeft: '8px', padding: '4px 8px', height: 'auto' }}
                      >
                        Close
                      </button>
                    )}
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
              {returnMessages.map((msg: Appreciation) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 0 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="return-message-card"
                >
                  <p className="return-message-text">&ldquo;{msg.content}&rdquo;</p>
                  
                  {msg.image_url && (
                    <div className="appreciation-image-wrapper">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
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
