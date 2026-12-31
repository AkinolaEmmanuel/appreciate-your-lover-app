import { notFound, redirect } from 'next/navigation';
import { Metadata } from 'next';
import { canReadNotes, getAccess } from '@/lib/access';
import { getSessionEmail, recipientLink } from '@/lib/session';
import { unwrapUserKey } from '@/lib/server-utils';
import { getAppreciations } from '@/app/actions/appreciations';
import { NoticeScreen } from '@/components/auth/NoticeScreen';
import { SignInForm } from '@/components/auth/SignInForm';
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

  const access = await getAccess(id);
  if (!access) notFound();

  if (access.kind === 'staff') {
    redirect(`/love/${access.staff.organizations.slug}/${access.staff.slug}`);
  }

  if (!canReadNotes(access)) {
    const email = await getSessionEmail();
    return (
      <NoticeScreen
        title="Private Notes"
        message={email
          ? `You're signed in as ${email}, which doesn't have access to these notes. Sign in with the email they were shared with.`
          : 'Sign in with the email these notes were written from or sent to.'}
      >
        <SignInForm area="lovers" color="#E91E63" next={`/love/${id}`} />
      </NoticeScreen>
    );
  }

  const { couple, isOwner } = access;

  // Only visitors who passed the check above ever receive the key.
  const encryptionKey = couple.key_blob ? unwrapUserKey(couple.key_blob) : null;
  if (couple.key_blob && !encryptionKey) {
    return <NoticeScreen title="Notes Unavailable" message="We couldn't unlock these notes right now. Please try again later." />;
  }

  const result = await getAppreciations(id);
  if (!result.success) {
    return <NoticeScreen title="Notes Unavailable" message="We couldn't load these notes. Please refresh to try again." />;
  }
  const appreciations = result.data ?? [];

  if (!isOwner || view === 'wrapped' || view === 'receive') {
    return (
      <ReceiverView
        user={{ id, sender_name: couple.sender_name, lover_name: couple.lover_name }}
        appreciations={appreciations}
        encryptionKey={encryptionKey}
        canReply={access.isRecipient}
      />
    );
  }

  return (
    <DashboardClient
      user={{ id, sender_name: couple.sender_name, lover_name: couple.lover_name, lover_email: couple.lover_email }}
      initialAppreciations={appreciations}
      encryptionKey={encryptionKey}
      shareLink={recipientLink(id)}
      scheduledFor={couple.is_sent ? null : couple.scheduled_for}
    />
  );
}
