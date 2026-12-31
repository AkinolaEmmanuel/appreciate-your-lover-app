'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart, X, Sparkles, Check, Send, ImagePlus, Trash2 } from 'lucide-react';
import { NoteParties } from '@/lib/types';
import { useReceiverStore } from '@/store/receiverStore';
import { useReturnMessages } from '@/hooks/useReturnMessages';
import { HeartRating } from '@/components/ui/HeartRating';
import { toast } from 'sonner';

interface ReturnMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: NoteParties;
  primaryColor?: string;
  icon?: React.ReactNode;
}

export function ReturnMessageModal({ isOpen, onClose, user, primaryColor = '#E91E63', icon }: ReturnMessageModalProps) {
  const {
    returnMessageContent,
    returnMessageRating,
    returnMessageCategory,
    returnMessageImage,
    returnMessageImagePreview,
    returnMessageStatus,
    setReturnMessageDraft,
    setReturnMessageImage,
    setReturnMessageStatus,
    resetReturnMessage
  } = useReceiverStore();

  const { createReturnMessage, isCreating } = useReturnMessages(user.id);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPEG, PNG, GIF, and WebP images are allowed');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File is too large. Maximum size is 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => setReturnMessageImage(file, ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setReturnMessageImage(null, null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async () => {
    if (!returnMessageContent.trim()) return;
    setReturnMessageStatus('idle');

    try {
      const result = await createReturnMessage({
        userId: user.id,
        content: returnMessageContent.trim(),
        rating: returnMessageRating,
        category: returnMessageCategory || undefined,
        image: returnMessageImage
      });

      if (result.success) {
        setReturnMessageStatus('success');
        setTimeout(() => {
          onClose();
          resetReturnMessage();
        }, 1500);
      } else {
        setReturnMessageStatus('error');
      }
    } catch {
      setReturnMessageStatus('error');
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded-lg" style={{ backgroundColor: `${primaryColor}1a` }}>
                {icon || <Heart size={20} fill={primaryColor} style={{ color: primaryColor }} />}
             </div>
             <h2 className="text-xl font-bold text-white tracking-tight">Response</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white/40 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 pt-2 space-y-8">
          <p className="text-sm text-white/60 font-medium leading-relaxed">
            Tell <span style={{ color: primaryColor }} className="font-bold">{user.sender_name}</span> something you appreciate about them ✨
          </p>

          <div className="space-y-6">
            <div className="space-y-3">
               <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">Your Message</label>
               <textarea
                value={returnMessageContent}
                onChange={(e) => setReturnMessageDraft({ content: e.target.value })}
                placeholder="I appreciate you because..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-white text-lg placeholder:text-white/20 focus:outline-none transition-all min-h-[160px] resize-none font-medium leading-relaxed italic"
                style={{ caretColor: primaryColor }}
                onFocus={(e) => e.currentTarget.style.borderColor = primaryColor}
                onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                maxLength={1000}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">Rating</label>
                    <div className="bg-white/5 border border-white/5 rounded-2xl p-4 inline-block">
                        <HeartRating 
                          value={returnMessageRating} 
                          onChange={(r) => setReturnMessageDraft({ rating: r })} 
                          activeColor={primaryColor}
                          icon={icon}
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 ml-1">Add Photo</label>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                        id="return-image-upload"
                    />
                    {!returnMessageImagePreview ? (
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full flex items-center justify-center gap-2 p-4 bg-white/5 border border-dashed border-white/10 rounded-2xl text-white/40 hover:text-white hover:bg-white/10 transition-all group/btn"
                        >
                            <ImagePlus size={18} className="group-hover/btn:scale-110 transition-transform" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Add Photo</span>
                        </button>
                    ) : (
                        <div className="relative rounded-2xl border border-white/10 overflow-hidden aspect-video">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={returnMessageImagePreview} alt="Preview" className="w-full h-full object-cover" />
                            <button
                                type="button"
                                onClick={removeImage}
                                className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500 rounded-full text-white transition-all backdrop-blur-md"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
          </div>

          <div className="pt-4">
              {returnMessageStatus === 'success' ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full bg-emerald-500/10 border border-emerald-500/30 rounded-2xl py-5 flex items-center justify-center gap-3 text-emerald-500 font-bold uppercase tracking-[0.2em] text-sm"
                >
                  <Sparkles size={20} />
                  Response sent! ✨
                </motion.div>
              ) : (
                <div className="space-y-4">
                  <motion.button
                    onClick={handleSend}
                    disabled={!returnMessageContent.trim() || isCreating}
                    className="w-full disabled:opacity-50 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all transform hover:scale-[1.01] active:scale-[0.99] shadow-xl uppercase tracking-widest text-sm"
                    style={{ 
                        backgroundColor: primaryColor,
                        boxShadow: `0 10px 30px ${primaryColor}4d`
                    }}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    {isCreating ? (
                        <Sparkles size={20} className="animate-spin text-white/50" />
                    ) : (
                      <Send size={18} />
                    )}
                    {isCreating ? 'SENDING...' : 'SEND RESPONSE'}
                  </motion.button>
                  
                  {returnMessageStatus === 'error' && (
                    <p className="text-red-500 text-xs font-bold text-center uppercase tracking-widest">
                       Failed to send. Please try again.
                    </p>
                  )}
                </div>
              )}
          </div>
        </div>

      </motion.div>
    </motion.div>
  );
}
