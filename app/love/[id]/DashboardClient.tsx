'use client';

import { useState, useEffect } from 'react';
import { signOut } from '@/app/actions/auth';
import { cancelSchedule } from '@/app/actions/sendLoveNotes';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Send, Sparkles, Plus, Clock, Check,
  Copy, LogOut, Lightbulb, AlertCircle,
  MessageCircleHeart, Calendar
} from 'lucide-react';
import { toast } from 'sonner';
import { NoteParties, User } from '@/lib/types';
import { Appreciation } from '@/lib/types';
import { AppreciationIdea } from '@/data/catalogue';
import { useDashboardStore } from '@/store/dashboardStore';
import { useClipboard } from '@/hooks/useClipboard';
import { useAppreciations } from '@/hooks/useAppreciations';
import { useReturnMessages } from '@/hooks/useReturnMessages';
import { AddAppreciationForm } from '@/components/dashboard/AddAppreciationForm';
import { AppreciationCard } from '@/components/dashboard/AppreciationCard';
import { IdeasModal } from '@/components/modals/IdeasModal';
import { calculateStats } from '@/lib/utils';
import { decryptContent, isEncrypted } from '@/lib/encryption';

interface DashboardClientProps {
  user: NoteParties & Pick<User, 'lover_email'>;
  initialAppreciations: Appreciation[];
  encryptionKey: string | null;
  /** Link for the lover: lets them read and reply, not edit. */
  shareLink: string;
  /** When the notes are due to be sent, if scheduled. */
  scheduledFor: string | null;
  // Theme props
  primaryColor?: string;
  icon?: React.ReactNode;
}

/** Formats a date for a datetime-local input, in the visitor's own timezone. */
function toLocalInput(date: Date): string {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function DashboardClient({ 
  user, 
  initialAppreciations, 
  encryptionKey,
  shareLink,
  scheduledFor,
  primaryColor = '#E91E63',
  icon
}: DashboardClientProps) {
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

  const { copied, copy } = useClipboard();
  const [sendMode, setSendMode] = useState<'now' | 'schedule' | null>(null);
  const [sendAt, setSendAt] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  // Null until the initial notes are decrypted, so the list never shows ciphertext
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [decryptedInitial, setDecryptedInitial] = useState<Appreciation[]>([]);
  const [isUnlocking, setIsUnlocking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all(initialAppreciations.map(async (app) =>
      encryptionKey && isEncrypted(app.content)
        ? { ...app, content: await decryptContent(app.content, encryptionKey) }
        : app
    )).then((decrypted) => {
      if (cancelled) return;
      setDecryptedInitial(decrypted);
      setActiveKey(encryptionKey);
      setIsUnlocking(false);
    });
    return () => { cancelled = true; };
  }, [initialAppreciations, encryptionKey]);

  const {
    appreciations,
    addAppreciation,
    removeAppreciation,
    isAdding
  } = useAppreciations(user.id, decryptedInitial, activeKey);

  const { returnMessages, isLoading: loadingReturnMessages } = useReturnMessages(user.id);
  
  const { avgRating } = calculateStats(appreciations);

  const handleStealIdea = (idea: AppreciationIdea) => {
    setDraft({ content: idea.text, category: idea.category });
    toggleIdeas(false);
    toggleAdding(true);
  };

  const copyLink = () => {
    copy(shareLink);
    toast.success(`Private link for ${user.lover_name} copied! 📋`);
  };

  if (isUnlocking) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center font-montserrat">
        <p className="text-white/60 font-bold">Unlocking your notes...</p>
      </div>
    );
  }

  const handleSend = () => {
    if (!sendMode) return;
    if (sendMode === 'now') {
      sendLoveNotes(user.id, 'now', user.lover_email, user.lover_name);
      return;
    }
    const date = new Date(sendAt);
    if (Number.isNaN(date.getTime()) || date <= new Date()) {
      toast.error('Please choose a time in the future.');
      return;
    }
    sendLoveNotes(user.id, 'schedule', user.lover_email, user.lover_name, date.toISOString());
  };

  const openSchedule = () => {
    setSendMode('schedule');
    clearSendStatus();
    if (!sendAt) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9, 0, 0, 0);
      setSendAt(toLocalInput(tomorrow));
    }
  };

  const chooseValentines = () => {
    const now = new Date();
    const date = new Date(now.getFullYear(), 1, 14, 9);
    if (date <= now) date.setFullYear(date.getFullYear() + 1);
    setSendAt(toLocalInput(date));
  };

  const handleCancelSchedule = async () => {
    setIsCancelling(true);
    try {
      const result = await cancelSchedule(user.id);
      if (result.success) toast.success('Schedule cancelled');
      else toast.error(result.error || 'Could not cancel the schedule');
    } catch {
      toast.error('Failed to connect. Please try again.');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white font-montserrat">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 h-20 md:h-24 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-2.5 rounded-xl`} style={{ backgroundColor: `${primaryColor}1a` }}>
               {icon || <Heart size={24} fill={primaryColor} style={{ color: primaryColor }} />}
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold tracking-tight">{user.sender_name}&apos;s Notes</h1>
              <p className="text-[10px] md:text-xs font-bold text-white/40 uppercase tracking-widest">Linked to {user.lover_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={copyLink} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-xs font-bold transition-all border border-white/10 uppercase tracking-widest">
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} className="text-white/50" />}
              <span className={copied ? 'text-emerald-500' : 'text-white/70'}>{copied ? 'Copied' : 'Share'}</span>
            </button>
            <form action={signOut}>
              <button type="submit" aria-label="Sign out" title="Sign out" className="p-2.5 bg-white/5 hover:bg-white/10 rounded-full transition-colors border border-white/10 group">
                <LogOut size={20} className="text-white/40 group-hover:text-white" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto px-6 py-12 md:py-16 space-y-12 relative">
        {/* Ambient Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-96 blur-[120px] pointer-events-none -z-10" style={{ backgroundColor: `${primaryColor}1a` }} />

        {/* Stats & Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8"
        >
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Hey {user.sender_name}! 👋</h2>
            <p className="text-white/50 font-medium leading-relaxed max-w-sm">
              Keep building your collection of appreciation for {user.lover_name}.
            </p>
          </div>
          <div className="flex items-center gap-10">
            <div className="text-center">
              <p className="text-4xl font-bold mb-1" style={{ color: primaryColor }}>{appreciations.length}</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">Notes</p>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div className="text-center">
              <p className="text-4xl font-bold text-emerald-500 mb-1">{avgRating}</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">Rating</p>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.button
            onClick={() => toggleAdding(true)}
            className="group relative py-5 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] shadow-xl overflow-hidden text-white"
            style={{ 
                backgroundColor: primaryColor,
                boxShadow: `0 10px 30px ${primaryColor}4d`
            }}
          >
            <Plus size={20} className="relative z-10" />
            <span className="font-bold uppercase tracking-widest text-sm relative z-10">Add Appreciation</span>
            <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
          </motion.button>
          
          <motion.button
            onClick={() => toggleIdeas(true)}
            className="bg-white/5 hover:bg-white/10 border border-white/10 py-5 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] font-bold uppercase tracking-widest text-sm text-white/70 hover:text-white"
          >
            <Lightbulb size={20} className="text-amber-500/60" />
            Steal an Idea
          </motion.button>
        </div>

        {/* Add Form Component */}
        <AnimatePresence>
          {isAddingOpen && (
            <div className="relative">
              <AddAppreciationForm
                userId={user.id}
                onAdd={addAppreciation}
                isSubmitting={isAdding}
                onClose={() => toggleAdding(false)}
                primaryColor={primaryColor}
                icon={icon}
              />
            </div>
          )}
        </AnimatePresence>

        {/* Appreciations List */}
        <div className="space-y-6">
           {appreciations.length === 0 ? (
                <div className="py-20 text-center bg-white/5 rounded-3xl border-2 border-dashed border-white/10 opacity-60">
                  <div className="mx-auto mb-4 text-white/10">
                    {icon || <Heart size={44} />}
                  </div>
                  <p className="text-lg font-bold text-white/50 mb-1 leading-relaxed px-10">No notes yet. Start writing something special!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {appreciations.map((appreciation, index) => (
                    <AppreciationCard
                        key={appreciation.id}
                        appreciation={appreciation}
                        index={index}
                        onDelete={(id) => removeAppreciation(id)}
                        userId={user.id}
                        primaryColor={primaryColor}
                        icon={icon}
                    />
                    ))}
                </div>
            )}
        </div>

        {/* Send Section */}
        {appreciations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className={`bg-[#0a0a0a] border rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden`}
            style={{ borderColor: `${primaryColor}33` }}
          >
            <div className="absolute top-0 right-0 p-12 blur-[80px] rounded-full pointer-events-none" style={{ backgroundColor: `${primaryColor}1a` }} />
            
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 rounded-xl" style={{ backgroundColor: `${primaryColor}1a` }}>
                 <Send size={24} style={{ color: primaryColor }} />
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">Share with {user.lover_name}</h3>
            </div>

            <p className="text-lg text-white/60 leading-relaxed mb-10 font-medium">
              Ready to reveal your appreciation? Send your collection now or schedule it for a special surprise delivery.
            </p>

            {scheduledFor && (
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6 p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10">
                <p className="text-sm font-medium">
                  Scheduled for <strong>{new Date(scheduledFor).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })}</strong>
                </p>
                <button onClick={handleCancelSchedule} disabled={isCancelling} className="text-sm font-bold underline text-white/70 hover:text-white disabled:opacity-50">
                  Cancel schedule
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
              <button
                onClick={() => { setSendMode('now'); clearSendStatus(); }}
                style={sendMode === 'now' ? { backgroundColor: primaryColor, borderColor: primaryColor, boxShadow: `0 10px 30px ${primaryColor}66` } : {}}
                className={`flex flex-col items-center justify-center p-8 rounded-3xl border-2 transition-all gap-4 text-center ${sendMode === 'now' ? 'text-white' : 'bg-white/5 border-white/10 text-white/50 hover:border-white/20'}`}
              >
                <div className={`p-4 rounded-2xl ${sendMode === 'now' ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'}`}>
                  <Send size={24} />
                </div>
                <div>
                   <p className={`font-bold uppercase tracking-widest text-xs mb-1 ${sendMode === 'now' ? 'text-white/80' : 'text-white/30'}`}>Option 01</p>
                   <p className="text-xl font-bold uppercase tracking-tight">Send Now</p>
                </div>
              </button>
              
              <button
                onClick={openSchedule}
                className={`group relative flex flex-col items-center justify-center p-8 rounded-3xl border-2 transition-all gap-4 text-center overflow-hidden ${sendMode === 'schedule' ? 'bg-emerald-500 border-emerald-500 shadow-xl shadow-emerald-900/40 text-white' : 'bg-white/5 border-white/10 text-white/50 hover:border-emerald-500/30'}`}
              >
                <div className={`p-4 rounded-2xl ${sendMode === 'schedule' ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'}`}>
                  <Calendar size={24} />
                </div>
                <div>
                  <p className={`font-bold uppercase tracking-widest text-xs mb-1 ${sendMode === 'schedule' ? 'text-white/80' : 'text-white/30'}`}>Option 02</p>
                  <p className="text-xl font-bold uppercase tracking-tight">Schedule</p>
                </div>
                <div className="absolute top-4 right-4 bg-amber-500/20 text-amber-500 text-[8px] font-bold px-2 py-1 rounded border border-amber-500/20 tracking-tighter">RECOMMENDED</div>
              </button>
            </div>

            <AnimatePresence>
              {sendMode && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-6 pt-6 border-t border-white/10"
                >
                  {sendStatus?.type !== 'success' && (
                    <div className="space-y-6">
                      <div className="flex items-start gap-4 p-5 bg-white/5 rounded-2xl border border-white/5">
                         <AlertCircle size={20} className="text-amber-500 mt-0.5 shrink-0" />
                         <p className="text-sm text-white/70 leading-relaxed font-medium">
                            {sendMode === 'schedule'
                              ? `We'll personally deliver your notes to ${user.lover_email} around the time you choose, usually within the hour.`
                              : `We'll send an email to ${user.lover_email} right now with a secure link to your private collection.`
                            }
                         </p>
                      </div>
                      
                      {sendMode === 'schedule' && (
                        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                          <label className="flex-1 space-y-2 text-sm text-white/60">
                            Date and time
                            <input
                              type="datetime-local"
                              value={sendAt}
                              min={toLocalInput(new Date())}
                              onChange={(e) => setSendAt(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 focus:border-emerald-500 rounded-xl py-3 px-4 text-white focus:outline-none [color-scheme:dark]"
                            />
                          </label>
                          <button type="button" onClick={chooseValentines} className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-bold">
                            Valentine&apos;s Day
                          </button>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <button
                          onClick={handleSend}
                          disabled={isSending}
                          style={!isSending ? { backgroundColor: sendMode === 'now' ? primaryColor : '#059669', boxShadow: `0 10px 30px ${sendMode === 'now' ? primaryColor : '#059669'}33` } : {}}
                          className={`flex-1 w-full font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest text-sm text-white disabled:opacity-50`}
                        >
                          {isSending ? (
                            <Sparkles size={20} className="animate-spin text-white/50" />
                          ) : (
                            <Check size={20} />
                          )}
                          {isSending ? 'PROCESSING...' : `CONFIRM ${sendMode === 'schedule' ? 'SCHEDULE' : 'SEND'}`}
                        </button>
                        <button onClick={() => { setSendMode(null); clearSendStatus(); }} className="px-10 py-5 bg-white/5 hover:bg-white/10 rounded-2xl text-white font-bold text-sm transition-all uppercase tracking-widest w-full sm:w-auto">
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {sendStatus && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex flex-col items-center gap-6 p-10 rounded-3xl border-2 text-center ${sendStatus.type === 'error' ? 'bg-rose-950/20 border-rose-500/30' : 'bg-emerald-950/20 border-emerald-500/30'}`}
                    >
                      <div className={`p-5 rounded-full ${sendStatus.type === 'error' ? 'bg-rose-500/20 text-rose-500' : 'bg-emerald-500/20 text-emerald-500'}`}>
                         {sendStatus.type === 'error' ? <AlertCircle size={40} /> : <Sparkles size={40} />}
                      </div>
                      <div>
                         <p className={`text-2xl font-bold mb-2 tracking-tight ${sendStatus.type === 'error' ? 'text-rose-500' : 'text-emerald-500'}`}>
                            {sendStatus.type === 'error' ? 'Oops! Connection Error' : 'Notes on the way!'}
                         </p>
                         <p className="text-white/60 font-medium max-w-sm">{sendStatus.message}</p>
                      </div>
                      <button 
                         onClick={() => { setSendMode(null); clearSendStatus(); }} 
                         className="px-10 py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-white font-bold text-xs uppercase tracking-widest transition-all"
                      >
                         Dismiss
                      </button>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Return Messages Section */}
        {!loadingReturnMessages && returnMessages.length > 0 && (
          <div className="space-y-8 pt-12 border-t border-white/5">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl">
                 <MessageCircleHeart size={24} className="text-emerald-500" />
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">Messages from {user.lover_name}</h3>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              {returnMessages.map((msg: Appreciation) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="bg-white/5 border border-white/5 rounded-3xl p-8 space-y-6"
                >
                  <blockquote className="text-xl md:text-2xl text-white font-medium leading-relaxed italic">
                      &ldquo;{msg.content}&rdquo;
                  </blockquote>
                  
                  {msg.image_url && (
                    <div className="rounded-2xl overflow-hidden border border-white/10 aspect-video relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={msg.image_url} alt="Return note" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 10 }, (_, i) => (
                           <Heart 
                              key={i} 
                              size={14} 
                              fill={i < (msg.rating || 0) ? primaryColor : 'transparent'} 
                              style={{ color: i < (msg.rating || 0) ? primaryColor : 'rgba(255,255,255,0.1)' }} 
                           />
                        ))}
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">
                        {new Date(msg.created_at!).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Feature Teaser */}
        <div className="text-center py-20 opacity-10 select-none">
           {icon || <Heart size={32} />}
           <p className="text-xs font-bold uppercase tracking-[0.4em] mt-4">Powered by Gratitude</p>
        </div>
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
