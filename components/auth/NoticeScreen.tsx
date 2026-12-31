import { Lock } from 'lucide-react';

interface NoticeScreenProps {
  title: string;
  message: React.ReactNode;
  color?: string;
  children?: React.ReactNode;
}

/** Full-page message shown in place of notes the visitor can't open. */
export function NoticeScreen({ title, message, color = '#E91E63', children }: NoticeScreenProps) {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 font-montserrat">
      <div className="max-w-md w-full bg-[#0a0a0a] border border-white/10 rounded-3xl p-10 shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-block p-5 rounded-2xl mb-6" style={{ backgroundColor: `${color}1a` }}>
            <Lock size={32} style={{ color }} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tighter">{title}</h1>
          <p className="text-white/50 text-sm font-medium leading-relaxed break-words">{message}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
