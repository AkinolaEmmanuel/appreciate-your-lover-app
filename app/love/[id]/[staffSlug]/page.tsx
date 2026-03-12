import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getUserBySlugs } from '@/lib/db-utils';
import { getAppreciations } from '@/app/actions/appreciations';
import { DashboardClient } from '../DashboardClient';
import { ReceiverView } from '../ReceiverView';
import { Building2, Users } from 'lucide-react';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

interface PageProps {
  params: Promise<{ id: string; staffSlug: string }>;
  searchParams: Promise<{ view?: string }>;
}

export default async function OrgStaffDashboard({ params, searchParams }: PageProps) {
  const { id: orgSlug, staffSlug } = await params;
  const { view } = await searchParams;

  // Verify staff exists in this org (id here is the org slug)
  const user = await getUserBySlugs(orgSlug, staffSlug);
  
  if (!user) {
    notFound();
  }

  // Fetch initial appreciations using the UUID of the staff member
  const { data: appreciations } = await getAppreciations(user.id);

  // If view mode is 'receive', show ReceiverView with organization theme
  if (view === 'wrapped' || view === 'receive') {
    return (
      <ReceiverView 
        user={user} 
        appreciations={appreciations || []} 
        hasKeyBlob={!!user.key_blob}
        primaryColor="#3B82F6"
        themeName="blue"
        icon={<Users size={160} fill="#3B82F6" className="text-blue-500 blur-[1px]" />}
        titlePrefix="OFFICE GRATITUDE"
        finalMessage="YOU'RE APPRECIATED!"
        finalSubtitle={`${user.sender_name} and your colleagues shared ${appreciations?.length || 0} notes of gratitude.`}
      />
    );
  }

  // Otherwise show Dashboard (adding mode)
  return (
    <DashboardClient 
      user={user} 
      initialAppreciations={appreciations || []} 
      hasKeyBlob={!!user.key_blob}
      primaryColor="#3B82F6"
      themeName="blue"
      icon={<Building2 size={24} fill="#3B82F6" className="text-blue-500" />}
    />
  );
}
