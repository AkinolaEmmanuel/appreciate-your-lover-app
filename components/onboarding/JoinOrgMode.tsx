'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Sparkles, ArrowRight, Building2, Check, Lock } from 'lucide-react';
import { registerStaff } from '@/app/actions/organizations';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface JoinOrgModeProps {
  orgId: string;
  orgName: string;
  orgSlug: string;
}

export function JoinOrgMode({ orgId, orgName, orgSlug }: JoinOrgModeProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });
  const [joinedStaff, setJoinedStaff] = useState<{ 
    id: string; 
    slug: string; 
    encryptionKey?: string;
    accessType?: string;
    revealDate?: string;
  } | null>(null);
  const router = useRouter();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await registerStaff(orgId, formData.name, formData.email);
      if (result.success && result.staffId) {
        setJoinedStaff({ 
            id: result.staffId, 
            slug: result.staffSlug || '', 
            encryptionKey: result.encryptionKey,
            accessType: result.accessType,
            revealDate: result.revealDate
        });
        
        if (result.accessType === 'immediate') {
            toast.success(`Welcome to ${orgName}!`);
        } else if (result.accessType === 'scheduled' && result.revealDate) {
            toast.success(`Joined! Your key will reveal on ${new Date(result.revealDate).toLocaleDateString()}`);
        } else {
            toast.success(`Joined ${orgName}!`);
        }
      } else {
        toast.error(result.error || 'Failed to join organization');
      }
    } catch (err) {
      toast.error('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, message: string = "Copied to clipboard!") => {
    navigator.clipboard.writeText(text);
    toast.success(message);
  };

  if (joinedStaff) {
    const descriptivePath = `/love/${orgSlug}/${joinedStaff.slug}`;
    const link = `${typeof window !== 'undefined' ? window.location.origin : ''}${descriptivePath}`;
    
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-12 bg-blue-500/5 blur-[80px] rounded-full pointer-events-none" />
          
          <div className="flex flex-col items-center mb-8 text-center">
            <div className="p-4 bg-emerald-500/10 rounded-full mb-4">
              <Check size={40} className="text-emerald-500" />
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Profile Ready!</h2>
            <p className="text-white/50 mt-2">Welcome to the {orgName} team.</p>
          </div>

          <div className="space-y-6">
            {/* Secret Key Section */}
            {joinedStaff.encryptionKey ? (
                <div className="space-y-3 bg-blue-500/5 border border-blue-500/10 rounded-2xl p-6 relative group">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-400/70 block text-center">Your Secret Workspace Key</label>
                    <div 
                        className="text-lg font-mono text-white break-all text-center cursor-pointer select-all"
                        onClick={() => copyToClipboard(joinedStaff.encryptionKey!, "Key copied! Keep it safe.")}
                    >
                        {joinedStaff.encryptionKey}
                    </div>
                    <p className="text-[10px] text-white/30 text-center leading-relaxed mt-2 uppercase tracking-wide">
                        Save this key safely. You'll need it to unlock your messages if you lose access.
                    </p>
                    <button 
                        onClick={() => copyToClipboard(joinedStaff.encryptionKey!, "Key copied!")}
                        className="absolute top-4 right-4 text-blue-500/50 hover:text-blue-500 transition-colors"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                    </button>
                </div>
            ) : (
                <div className="space-y-4 bg-white/2 border border-white/5 rounded-2xl p-8 text-center">
                    <div className="mx-auto w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-2">
                        <Lock size={20} className="text-white/20" />
                    </div>
                    <p className="text-sm font-bold text-white/80">Key Delivery: {joinedStaff.accessType === 'scheduled' ? 'Scheduled' : 'Restricted'}</p>
                    <p className="text-xs text-white/30 leading-relaxed px-4">
                        {joinedStaff.accessType === 'scheduled' && joinedStaff.revealDate 
                            ? `Your workspace key will be emailed to you on ${new Date(joinedStaff.revealDate).toLocaleDateString()}.`
                            : "Your workspace administrator has restricted message access for this workspace."
                        }
                    </p>
                </div>
            )}

            <div className="space-y-3">
                <p className="text-[10px] text-white/30 text-center uppercase tracking-widest font-bold">Your Personal Link</p>
                <div className="bg-white/5 border border-white/5 rounded-2xl p-4 text-white font-mono break-all text-center text-xs opacity-60">
                {link}
                </div>
            </div>
            
            <button
              onClick={() => router.push(descriptivePath)}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all transform hover:scale-[1.02] active:scale-98 shadow-lg shadow-blue-900/20"
            >
              Go to Dashboard
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md"
    >
      <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="p-4 bg-blue-500/10 rounded-2xl mb-4">
            <Building2 size={32} className="text-blue-500" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Join {orgName}</h2>
          <p className="text-sm text-white/50 mt-1 uppercase tracking-widest font-bold">Step into a culture of gratitude</p>
        </div>

        <form onSubmit={handleJoin} className="space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-blue-500 transition-all font-bold"
                required
              />
            </div>
            
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="email"
                placeholder="Work Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-blue-500 transition-all font-bold"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-xl uppercase tracking-widest"
          >
            {isLoading ? <Sparkles size={20} className="animate-spin" /> : <>Join Workspace <ArrowRight size={20} /></>}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
