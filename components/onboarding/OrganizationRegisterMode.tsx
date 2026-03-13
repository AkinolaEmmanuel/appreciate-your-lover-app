'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, User, Mail, Sparkles, ArrowRight, Building2, Calendar, Plus, Trash2, Check, Copy, Key, Zap, Clock, EyeOff } from 'lucide-react';
import { registerOrganization, registerStaff, type OrgRegisterData } from '@/app/actions/organizations';
import { toast } from 'sonner';

interface OrganizationRegisterModeProps {
  onGoToLogin?: () => void;
}

export function OrganizationRegisterMode({ onGoToLogin }: OrganizationRegisterModeProps) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [orgId, setOrgId] = useState<string | null>(null);
  const [orgSlug, setOrgSlug] = useState<string | null>(null);
  const [adminKey, setAdminKey] = useState<string | null>(null);
  const [showKeyScreen, setShowKeyScreen] = useState(false);
  
  // Step 1: Org Info
  const [orgData, setOrgData] = useState<OrgRegisterData>({
    orgName: '',
    adminName: '',
    adminEmail: '',
    deadline: '',
    accessType: 'immediate',
    revealDate: '',
  });

  // Step 2: Staff Management
  const [staffList, setStaffList] = useState<{ name: string; email: string; id?: string; slug?: string }[]>([]);
  const [newStaff, setNewStaff] = useState({ name: '', email: '' });

  const handleOrgRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orgData.accessType === 'scheduled' && !orgData.revealDate) {
        toast.error('Please select a reveal date for your team.');
        return;
    }
    
    setIsLoading(true);

    try {
      const result = await registerOrganization(orgData);
      if (result.success && result.orgId) {
        setOrgId(result.orgId);
        setOrgSlug(result.orgSlug || null);
        setAdminKey(result.encryptionKey || null);
        setShowKeyScreen(true);
        toast.success(`Organization '${orgData.orgName}' registered!`);
      } else {
        toast.error(result.error || 'Failed to register organization');
      }
    } catch (err) {
      toast.error('Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddStaff = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newStaff.name || !newStaff.email) return;
    if (!orgId) return;

    setIsLoading(true);
    try {
      const result = await registerStaff(orgId, newStaff.name, newStaff.email);
      if (result.success && result.staffId) {
        setStaffList([...staffList, { ...newStaff, id: result.staffId, slug: result.staffSlug }]);
        setNewStaff({ name: '', email: '' });
        toast.success(`${newStaff.name} added to the team!`);
      } else {
        toast.error(result.error || 'Failed to add staff member');
      }
    } catch (err) {
      toast.error('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  const copyStaffLink = (staff: { id?: string; slug?: string }) => {
    // We favor the descriptive URL: /love/org-slug/staff-slug
    // Falls back to direct ID if slugs aren't available for some reason
    const path = (orgSlug && staff.slug) 
      ? `/love/${orgSlug}/${staff.slug}` 
      : `/love/${staff.id}`;
      
    const link = `${window.location.origin}${path}`;
    navigator.clipboard.writeText(link);
    toast.success('Descriptive link copied! ');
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
          {showKeyScreen ? (
            <motion.div
              key="keyscreen"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="flex flex-col items-center mb-6 text-center">
                 <div className="p-4 bg-blue-500/10 rounded-2xl mb-4">
                    <Key size={32} className="text-blue-500" />
                 </div>
                 <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Your Workspace Admin Key</h2>
                 <p className="text-sm text-white/50 mt-1 uppercase tracking-widest font-bold">Safeguard your workspace access</p>
              </div>

              <div className="p-8 bg-blue-500/5 border border-blue-500/20 rounded-2xl space-y-4">
                <p className="text-xs text-blue-400 font-bold uppercase tracking-widest text-center">Admin Secret Key</p>
                <div className="relative group">
                    <div className="w-full bg-black/40 border border-white/10 rounded-xl p-6 font-mono text-xl text-white break-all text-center select-all">
                        {adminKey}
                    </div>
                    <button 
                        onClick={() => {
                            navigator.clipboard.writeText(adminKey || '');
                            toast.success('Admin key copied!');
                        }}
                        className="absolute top-2 right-2 p-2 text-white/30 hover:text-white transition-colors"
                    >
                        <Copy size={16} />
                    </button>
                </div>
                <p className="text-[10px] text-white/30 text-center leading-relaxed italic">
                    This key is required to manage your organization. We've also sent it to <strong>{orgData.adminEmail}</strong>. Keep it safe as it cannot be easily recovered.
                </p>
              </div>

              <button
                onClick={() => {
                    setShowKeyScreen(false);
                    setStep(2);
                }}
                className="w-full bg-white text-black font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-xl uppercase tracking-widest text-sm"
              >
                Continue to Staff Setup
                <ArrowRight size={20} />
              </button>
            </motion.div>
          ) : step === 1 ? (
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
                        <p className="text-[10px] text-white/30 mt-2 ml-1 uppercase tracking-widest font-bold">Close Date (Optional)</p>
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
                         {[
                           { id: 'immediate', label: 'Now', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
                           { id: 'scheduled', label: 'Later', icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                           { id: 'hidden', label: 'Never', icon: EyeOff, color: 'text-rose-400', bg: 'bg-rose-400/10' },
                         ].map((opt) => (
                           <button
                             key={opt.id}
                             type="button"
                             onClick={() => setOrgData({ ...orgData, accessType: opt.id as any })}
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
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div className="flex flex-col items-center mb-10 text-center">
                <div className="p-4 bg-emerald-500/10 rounded-2xl mb-4">
                  <Users size={32} className="text-emerald-500" />
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Add Your Team</h2>
                <p className="text-sm text-white/50 mt-1 uppercase tracking-widest font-bold">Generate links for staff members</p>
              </div>

              <div className="space-y-6">
                {/* Manual Add */}
                <form onSubmit={handleAddStaff} className="flex flex-col md:flex-row gap-4">
                  <input
                    type="text"
                    placeholder="Staff Name"
                    value={newStaff.name}
                    onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl py-3 px-6 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
                  />
                  <input
                    type="email"
                    placeholder="Staff Email"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl py-3 px-6 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
                  />
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 p-3 rounded-xl text-white transition-all transform active:scale-90 shadow-lg shadow-emerald-500/20"
                  >
                    <Plus size={24} />
                  </button>
                </form>

                {/* Staff List */}
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                  {staffList.map((staff, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl group">
                      <div>
                        <p className="text-white font-bold">{staff.name}</p>
                        <p className="text-xs text-white/30">{staff.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => copyStaffLink(staff)}
                          className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-white/50 hover:text-white transition-all"
                          title="Copy Link"
                        >
                          <Copy size={16} />
                        </button>
                        <button className="p-2 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg text-rose-500 transition-all">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {staffList.length === 0 && (
                    <div className="text-center py-10 bg-white/2 rounded-2xl border border-dashed border-white/10">
                       <p className="text-white/20 text-sm font-bold uppercase tracking-widest">No staff added yet</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-white/5">
                   <button
                    onClick={() => {
                       const link = `${window.location.origin}/join/${orgId}`;
                       navigator.clipboard.writeText(link);
                       toast.success('Join link copied!');
                    }}
                    className="flex-1 px-6 py-4 bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 font-bold rounded-2xl border border-blue-500/20 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
                   >
                     <Copy size={16} />
                     Share Join Link
                   </button>
                   <button
                    onClick={() => toast.success('Workspace setup complete!')}
                    className="flex-1 bg-white text-black font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all transform active:scale-95 shadow-xl uppercase tracking-widest text-sm"
                   >
                     Finish Setup
                     <Check size={20} />
                   </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
