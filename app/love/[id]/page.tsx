import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { supabase } from '@/lib/supabase';
import { getAppreciations } from '@/app/actions/appreciations';
import { DashboardClient } from './DashboardClient';
import { ReceiverView } from './ReceiverView';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ view?: string }>;
}

export default async function LoveDashboard({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { view } = await searchParams;

  // Verify the couple exists in the database
  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !user) {
    notFound();
  }

  // Fetch existing appreciations
  const { appreciations } = await getAppreciations(id);

  // If view=wrapped or view=receive, show the receiver experience
  // This is what the lover sees when they click the email link
  if (view === 'wrapped' || view === 'receive') {
    return (
      <ReceiverView 
        user={user} 
        appreciations={appreciations || []} 
      />
    );
  }

  // Default: show the dashboard for creating appreciations
  return (
    <DashboardClient 
      user={user} 
      initialAppreciations={appreciations || []} 
    />
  );
}
