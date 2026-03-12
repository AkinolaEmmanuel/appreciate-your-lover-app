'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Sparkles, ArrowRight, Building2, Check } from 'lucide-react';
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
  const [joinedStaff, setJoinedStaff] = useState<{ id: string; slug: string } | null>(null);
  const router = useRouter();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await registerStaff(orgId, formData.name, formData.email);
      if (result.success && result.staffId) {
        setJoinedStaff({ id: result.staffId, slug: result.staffSlug || '' });
        toast.success(`Welcome to ${orgName}! 🎉`);
      } else {
        toast.error('Failed to join organization. Please try again.');
      }
    } catch (err) {
      toast.error('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  if (joinedStaff) {
    const descriptivePath = `/love/${orgSlug}/${joinedStaff.slug}`;
    const directPath = `/love/${joinedStaff.id}`;
    const link = `${window.location.origin}${descriptivePath}`;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md text-center space-y-8"
      >
        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-10 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col items-center mb-8">
            <div className="p-4 bg-emerald-500/10 rounded-full mb-4">
              <Check size={48} className="text-emerald-500" />
            </div>
            <h2 className="text-3xl font-bold text-white tracking-tight">You're In!</h2>
            <p className="text-white/50 mt-2">Your profile has been created for {orgName}.</p>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-white/40 uppercase tracking-widest font-bold">Your Personal Link</p>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-mono break-all text-center text-sm">
              {link}
            </div>
            
            <button
              onClick={() => router.push(descriptivePath)}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all"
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
