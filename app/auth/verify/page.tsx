import { Metadata } from 'next';
import Link from 'next/link';
import { completeSignIn } from '@/app/actions/auth';
import { verifyToken } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Sign in',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  const payload = typeof token === 'string' ? verifyToken('signin', token) : null;

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 font-montserrat">
      <div className="max-w-md w-full bg-[#0a0a0a] border border-white/10 rounded-3xl p-10 shadow-2xl text-center">
        {payload ? (
          <form action={completeSignIn} className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tighter">Almost there</h1>
            <p className="text-white/50 text-sm break-words">
              Continue as <strong className="text-white">{payload.email}</strong>
            </p>
            <input type="hidden" name="token" value={token as string} />
            <button type="submit" className="w-full bg-[#E91E63] hover:bg-[#E91E63]/80 font-bold py-4 rounded-2xl transition-all">
              Continue
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tighter">This link has expired</h1>
            <p className="text-white/50 text-sm">Sign-in links work once and last 15 minutes. Request a new one to continue.</p>
            <div className="flex gap-3">
              <Link href="/lovers" className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 font-bold py-4 rounded-2xl text-sm">For Lovers</Link>
              <Link href="/organizations" className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 font-bold py-4 rounded-2xl text-sm">For Organizations</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
