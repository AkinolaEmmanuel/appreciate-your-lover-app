import Link from 'next/link';
import { Heart, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center">
        <div className="mb-6">
          <Heart size={64} className="mx-auto text-[var(--pink)]" />
        </div>
        <h1 className="text-4xl font-bold text-[var(--wine)] mb-4">
          Love Link Not Found
        </h1>
        <p className="text-[var(--text-muted)] text-lg mb-8 max-w-md">
          This love link doesn&apos;t exist or may have been removed.
          Double-check the URL or create a new one!
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[var(--wine)] to-[var(--rose)] text-white rounded-full font-medium hover:shadow-lg transition-all"
        >
          <ArrowLeft size={20} />
          Create a Love Link
        </Link>
      </div>
    </div>
  );
}
