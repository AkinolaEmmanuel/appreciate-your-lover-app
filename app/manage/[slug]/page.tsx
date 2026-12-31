import { Metadata } from 'next';
import { NoticeScreen } from '@/components/auth/NoticeScreen';
import { SignInForm } from '@/components/auth/SignInForm';
import { getManagedOrganization, getOtherOrganizations, getStaffSummaries } from '@/lib/organizations';
import { getSessionEmail } from '@/lib/session';
import { ManageClient } from './ManageClient';

export const metadata: Metadata = {
  title: 'Manage workspace',
  robots: { index: false, follow: false },
};

export default async function ManagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const org = await getManagedOrganization('slug', slug);

  // Same screen whether the workspace is missing or belongs to someone else
  if (!org) {
    const email = await getSessionEmail();
    return (
      <NoticeScreen
        color="#3B82F6"
        title="Admin Sign In"
        message={email
          ? `You're signed in as ${email}, which doesn't manage this workspace.`
          : 'Sign in with the email this workspace was created with.'}
      >
        <SignInForm area="organizations" color="#3B82F6" next={`/manage/${slug}`} />
      </NoticeScreen>
    );
  }

  const [staff, others] = await Promise.all([getStaffSummaries(org.id), getOtherOrganizations(org)]);

  return (
    // Keyed so unsaved settings never carry over to another workspace
    <ManageClient
      key={org.id}
      org={{
        id: org.id,
        name: org.name,
        slug: org.slug,
        accessType: org.access_type ?? 'immediate',
        revealDate: org.reveal_date?.slice(0, 10) ?? '',
        deadline: org.deadline?.slice(0, 10) ?? '',
      }}
      staff={staff}
      others={others}
    />
  );
}
