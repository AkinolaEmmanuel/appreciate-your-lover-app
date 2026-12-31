'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Sparkles, ArrowRight, Building2, Calendar, Zap, Clock, EyeOff } from 'lucide-react';
import { registerOrganization, type OrgRegisterData } from '@/app/actions/organizations';
import { toast } from 'sonner';

export function OrganizationRegisterMode() {
  const [created, setCreated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Step 1: Org Info
  const [orgData, setOrgData] = useState<OrgRegisterData>({
    orgName: '',
    adminName: '',
    adminEmail: '',
    deadline: '',
    accessType: 'immediate',
    revealDate: '',
  });

  const handleOrgRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orgData.accessType === 'scheduled' && !orgData.revealDate) {
        toast.error('Please select a reveal date for your team.');
        return;
    }
    
    setIsLoading(true);

    try {
      const result = await registerOrganization(orgData);
      if (result.success) {
        setCreated(true);
        toast.success(`Organization '${orgData.orgName}' registered!`);
      } else {
        toast.error(result.error || 'Failed to register organization');
      }
    } catch {
      toast.error('Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-2xl"
    >
      <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 bg-blue-500/5 blur-[80px] rounded-full pointer-events-none" />

        <AnimatePresence mode="wait">
          {!created ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              <div className="flex flex-col items-center mb-10 text-center">
                <div className="p-4 bg-blue-500/10 rounded-2xl mb-4">
                  <Building2 size={32} className="text-blue-500" />
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Register Your Organization</h2>
                <p className="text-sm text-white/50 mt-1 uppercase tracking-widest font-bold">Build a Culture of Gratitude</p>
              </div>

              <form onSubmit={handleOrgRegister} className="space-y-6">
                <div className="space-y-4">
                   <div className="relative">
                      <Building2 size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                      <input
                        type="text"
                        placeholder="Organization Name"
                        value={orgData.orgName}
                        onChange={(e) => setOrgData({ ...orgData, orgName: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-blue-500 transition-all"
                        required
                      />
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                        <input
                          type="text"
                          placeholder="Admin Name"
                          value={orgData.adminName}
                          onChange={(e) => setOrgData({ ...orgData, adminName: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-blue-500 transition-all"
                          required
                        />
                      </div>
                      <div className="relative">
                        <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                        <input
                          type="email"
                          placeholder="Admin Email"
                          value={orgData.adminEmail}
                          onChange={(e) => setOrgData({ ...orgData, adminEmail: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-blue-500 transition-all"
                          required
                        />
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                        <input
                          type="date"
                          value={orgData.deadline}
                          onChange={(e) => setOrgData({ ...orgData, deadline: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-blue-500 transition-all [color-scheme:dark]"
                        />
                        <p className="text-[10px] text-white/30 mt-2 ml-1 uppercase tracking-widest font-bold">Last Day to Write Notes (Optional)</p>
                      </div>

                      {orgData.accessType === 'scheduled' && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="relative"
                        >
                           <Clock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                           <input
                             type="date"
                             value={orgData.revealDate}
                             onChange={(e) => setOrgData({ ...orgData, revealDate: e.target.value })}
                             className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-base focus:outline-none focus:border-emerald-500 transition-all [color-scheme:dark]"
                             required
                           />
                           <p className="text-[10px] text-emerald-500/70 mt-2 ml-1 uppercase tracking-widest font-bold">Reveal Date (Required)</p>
                        </motion.div>
                      )}
                   </div>

                   <div className="space-y-3 pt-2">
                      <p className="text-[10px] text-white/30 ml-1 uppercase tracking-widest font-bold">Message Visibility for Staff</p>
                      <div className="grid grid-cols-3 gap-3">
                         {([
                           { id: 'immediate', label: 'Now', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
                           { id: 'scheduled', label: 'Later', icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                           { id: 'hidden', label: 'Hidden', icon: EyeOff, color: 'text-rose-400', bg: 'bg-rose-400/10' },
                         ] as const).map((opt) => (
                           <button
                             key={opt.id}
                             type="button"
                             onClick={() => setOrgData({ ...orgData, accessType: opt.id })}
                             className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                               orgData.accessType === opt.id 
                               ? `border-white/40 ${opt.bg}` 
                               : 'border-white/5 bg-white/2 hover:bg-white/5'
                             }`}
                           >
                              <opt.icon size={20} className={opt.color} />
                              <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">{opt.label}</span>
                           </button>
                         ))}
                      </div>
                   </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-xl shadow-blue-900/20 uppercase tracking-widest"
                >
                  {isLoading ? <Sparkles size={20} className="animate-spin" /> : <>Create Workspace <ArrowRight size={20} /></>}
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="created"
              role="status"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-center space-y-6"
            >
              <Mail size={40} className="text-blue-500 mx-auto" />
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Check your email</h2>
              <p className="text-white/60 leading-relaxed break-words">
                {orgData.orgName} is ready. We sent a link to <strong className="text-white">{orgData.adminEmail}</strong>. Open it to add your team and manage your workspace.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
