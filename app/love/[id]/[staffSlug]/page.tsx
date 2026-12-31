import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { Users } from 'lucide-react';
import { getStaffAccessBySlugs } from '@/lib/access';
import { getAppreciations } from '@/app/actions/appreciations';
import { NoticeScreen } from '@/components/auth/NoticeScreen';
import { SignInForm } from '@/components/auth/SignInForm';
import { ReceiverView } from '../ReceiverView';
import { ContributeView } from './ContributeView';

const BLUE = '#3B82F6';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

interface PageProps {
  params: Promise<{ id: string; staffSlug: string }>;
}

export default async function OrgStaffPage({ params }: PageProps) {
  // id here is the org slug
  const { id: orgSlug, staffSlug } = await params;

  const access = await getStaffAccessBySlugs(orgSlug, staffSlug);
  if (!access) notFound();

  const { staff, isStaffMember, isRevealed, isClosed } = access;

  // Colleagues can write a note, but never see the ones already there
  if (!isStaffMember) {
    const path = `/love/${orgSlug}/${staffSlug}`;
    if (isClosed) {
      return (
        <NoticeScreen
          color={BLUE}
          title="Notes Are Closed"
          message={`${staff.organizations.name} is no longer accepting notes for ${staff.name}. If you're ${staff.name}, sign in to read yours.`}
        >
          <SignInForm area="organizations" color={BLUE} next={path} />
        </NoticeScreen>
      );
    }
    return (
      <ContributeView
        staffId={staff.id}
        staffName={staff.name}
        orgName={staff.organizations.name}
        path={path}
      />
    );
  }

  if (!isRevealed) {
    const { access_type, reveal_date } = staff.organizations;
    return (
      <NoticeScreen
        color={BLUE}
        title="Not Revealed Yet"
        message={access_type === 'scheduled' && reveal_date
          ? `Your notes will be revealed on ${new Date(reveal_date).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })}.`
          : 'Your workspace administrator has not revealed these notes yet.'}
      />
    );
  }

  const result = await getAppreciations(staff.id);
  if (!result.success) {
    return <NoticeScreen color={BLUE} title="Notes Unavailable" message="We couldn't load your notes. Please refresh to try again." />;
  }
  const appreciations = result.data ?? [];

  return (
    <ReceiverView
      user={{ id: staff.id, sender_name: 'Colleagues', lover_name: staff.name }}
      appreciations={appreciations}
      encryptionKey={null}
      canReply={false}
      primaryColor={BLUE}
      themeName="blue"
      icon={<Users size={160} fill={BLUE} className="text-blue-500 blur-[1px]" />}
      titlePrefix="OFFICE GRATITUDE"
      finalMessage="YOU'RE APPRECIATED!"
      finalSubtitle={`Your colleagues shared ${appreciations.length} notes of gratitude.`}
    />
  );
}
