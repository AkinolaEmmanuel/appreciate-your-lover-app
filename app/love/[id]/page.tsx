import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAppreciations } from '@/app/actions/appreciations';
import { DashboardClient } from './DashboardClient';
import { ReceiverView } from './ReceiverView';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ view?: string }>;
}

export default async function LoveDashboard({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { view } = await searchParams;

  // Verify user/couple exists
  const { data: user, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !user) {
    notFound();
  }

  // Fetch initial appreciations
  const { appreciations } = await getAppreciations(user.id);

  // If view mode is 'receive' (e.g. from email link), show ReceiverView
  if (view === 'wrapped' || view === 'receive') {
    return <ReceiverView user={user} appreciations={appreciations || []} hasKeyBlob={!!user.key_blob} />;
  }

  // Otherwise show Dashboard (adding mode)
  return <DashboardClient user={user} initialAppreciations={appreciations || []} hasKeyBlob={!!user.key_blob} />;
}
