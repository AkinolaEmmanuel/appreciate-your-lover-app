import { notFound } from 'next/navigation';
import { getOrganization } from '@/app/actions/organizations';
import { JoinOrgMode } from '@/components/onboarding/JoinOrgMode';
import { FallingHearts } from '@/components/FallingHearts';
import Link from 'next/link';
import { ChevronLeft, Building2, Users } from 'lucide-react';

interface JoinPageProps {
  params: Promise<{ id: string }>;
}

export default async function JoinOrganizationPage({ params }: JoinPageProps) {
  const { id } = await params;
  
  const org = await getOrganization(id);
  
  if (!org) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden font-montserrat">
      <FallingHearts color="#3B82F6" icon={<Users size={20} />} />
      
      {/* Header */}
      <header className="relative z-20 px-6 md:px-12 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors mr-2">
            <ChevronLeft size={20} />
          </Link>
          <Building2 size={26} className="text-blue-500" />
          <span className="text-xl font-bold tracking-tighter">AppreciateYourOrg</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6 relative z-20">
        <JoinOrgMode orgId={org.id} orgName={org.name} orgSlug={org.slug} />
      </main>

      {/* Footer */}
      <footer className="relative z-20 p-8 text-center text-white/40">
        <p className="text-xs">
          Empowering teams to grow through gratitude.
        </p>
      </footer>
    </div>
  );
}
