'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, Copy, LogOut, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { removeStaff, updateWorkspace } from '@/app/actions/admin';
import { signOut } from '@/app/actions/auth';
import { registerStaff } from '@/app/actions/organizations';
import type { AccessType, StaffSummary } from '@/lib/organizations';

interface ManageClientProps {
  org: { id: string; name: string; slug: string; accessType: AccessType; revealDate: string; deadline: string };
  staff: StaffSummary[];
  others: { name: string; slug: string }[];
}

const INPUT = 'w-full bg-white/5 border border-white/10 focus:border-blue-500 rounded-xl py-3 px-4 text-white focus:outline-none [color-scheme:dark]';
const CARD = 'bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 md:p-8 space-y-6';
const PRIMARY = 'bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl transition-all';

const VISIBILITY: { id: AccessType; label: string; hint: string }[] = [
  { id: 'immediate', label: 'Visible now', hint: 'Staff can read notes as they arrive.' },
  { id: 'scheduled', label: 'On a date', hint: 'Notes open on the reveal date and staff are emailed.' },
  { id: 'hidden', label: 'Hidden', hint: 'Notes stay closed until you reveal them.' },
];

export function ManageClient({ org, staff, others }: ManageClientProps) {
  const router = useRouter();
  const [settings, setSettings] = useState({ accessType: org.accessType, revealDate: org.revealDate, deadline: org.deadline });
  const [newStaff, setNewStaff] = useState({ name: '', email: '' });
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const willReveal = settings.accessType === 'immediate' && org.accessType !== 'immediate';

  const run = async (action: () => Promise<{ success: boolean; error?: string }>, onSuccess: () => void) => {
    setIsBusy(true);
    try {
      const result = await action();
      if (result.success) {
        onSuccess();
        router.refresh();
      } else {
        toast.error(result.error || 'Something went wrong');
      }
    } catch {
      toast.error('Failed to connect. Please try again.');
    } finally {
      setIsBusy(false);
    }
  };

  const copyLink = async (path: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy the link');
    }
  };

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    let message = 'Settings saved';
    run(async () => {
      const result = await updateWorkspace({ orgId: org.id, ...settings });
      message = result.data ?? message;
      return result;
    }, () => toast.success(message));
  };

  const addStaff = (e: React.FormEvent) => {
    e.preventDefault();
    run(() => registerStaff(org.id, newStaff.name, newStaff.email), () => {
      toast.success(`${newStaff.name} added`);
      setNewStaff({ name: '', email: '' });
    });
  };

  return (
    <div className="min-h-screen bg-black text-white font-montserrat">
      <main className="max-w-3xl mx-auto px-6 py-12 space-y-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Building2 size={28} className="text-blue-500 shrink-0" />
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight break-words min-w-0">{org.name}</h1>
          </div>
          <form action={signOut}>
            <button type="submit" aria-label="Sign out" title="Sign out" className="p-2.5 bg-white/5 hover:bg-white/10 rounded-full border border-white/10">
              <LogOut size={20} className="text-white/60" />
            </button>
          </form>
        </header>

        {others.length > 0 && (
          <nav aria-label="Your other workspaces" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <span className="text-white/50">Your other workspaces:</span>
            {others.map((other) => (
              <Link key={other.slug} href={`/manage/${other.slug}`} className="text-blue-400 hover:underline">{other.name}</Link>
            ))}
          </nav>
        )}

        <section className={CARD}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-bold">Team ({staff.length})</h2>
            <button onClick={() => copyLink(`/join/${org.id}`)} className="flex items-center gap-2 text-sm font-bold text-blue-400 hover:text-blue-300">
              <Copy size={16} /> Copy join link
            </button>
          </div>

          <form onSubmit={addStaff} className="flex flex-col md:flex-row gap-3">
            <input type="text" required maxLength={100} aria-label="Staff name" placeholder="Name" value={newStaff.name}
              onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })} className={INPUT} />
            <input type="email" required aria-label="Staff email" placeholder="Work email" value={newStaff.email}
              onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} className={INPUT} />
            <button type="submit" disabled={isBusy} className={`${PRIMARY} shrink-0`}>Add</button>
          </form>

          {staff.length === 0 ? (
            <p className="text-white/50 text-sm">Nobody yet. Add someone above, or share the join link.</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {staff.map((person) => (
                <li key={person.id} className="py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold break-words">{person.name}</p>
                    <p className="text-sm text-white/50 break-all">
                      {person.email} · {person.noteCount} {person.noteCount === 1 ? 'note' : 'notes'}
                    </p>
                  </div>
                  {confirmingId === person.id ? (
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-white/60">Delete {person.name} and their notes?</span>
                      <button
                        disabled={isBusy}
                        onClick={() => run(() => removeStaff(org.id, person.id), () => {
                          setConfirmingId(null);
                          toast.success(`${person.name} removed`);
                        })}
                        className="font-bold text-red-400 hover:text-red-300 disabled:opacity-50"
                      >
                        Delete
                      </button>
                      <button onClick={() => setConfirmingId(null)} className="font-bold text-white/60 hover:text-white">Cancel</button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button onClick={() => copyLink(`/love/${org.slug}/${person.slug}`)} aria-label={`Copy link for ${person.name}`} title="Copy link"
                        className="p-2.5 bg-white/5 hover:bg-white/10 rounded-lg text-white/60 hover:text-white">
                        <Copy size={16} />
                      </button>
                      <button onClick={() => setConfirmingId(person.id)} aria-label={`Remove ${person.name}`} title="Remove"
                        className="p-2.5 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-red-400">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <form onSubmit={saveSettings} className={CARD}>
          <h2 className="text-xl font-bold">Settings</h2>

          <fieldset className="space-y-3">
            <legend className="text-sm text-white/60 mb-3">When can staff read their notes?</legend>
            {VISIBILITY.map((option) => (
              <label key={option.id} className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${settings.accessType === option.id ? 'border-blue-500 bg-blue-500/10' : 'border-white/10'}`}>
                <input type="radio" name="accessType" className="mt-1 accent-blue-500" checked={settings.accessType === option.id}
                  onChange={() => setSettings({ ...settings, accessType: option.id })} />
                <span>
                  <span className="font-bold block">{option.label}</span>
                  <span className="text-sm text-white/50">{option.hint}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="grid md:grid-cols-2 gap-4">
            {settings.accessType === 'scheduled' && (
              <label className="space-y-2 text-sm text-white/60">
                Reveal date
                <input type="date" required value={settings.revealDate} className={INPUT}
                  onChange={(e) => setSettings({ ...settings, revealDate: e.target.value })} />
              </label>
            )}
            <label className="space-y-2 text-sm text-white/60">
              Last day to write notes (optional)
              <input type="date" value={settings.deadline} className={INPUT}
                onChange={(e) => setSettings({ ...settings, deadline: e.target.value })} />
            </label>
          </div>

          <button type="submit" disabled={isBusy} className={PRIMARY}>
            {willReveal ? 'Reveal notes and email the team' : 'Save settings'}
          </button>
        </form>
      </main>
    </div>
  );
}
