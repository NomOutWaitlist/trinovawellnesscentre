import { createFileRoute, redirect, Link } from '@tanstack/react-router';
import { getStaffAccess } from '@/lib/work-tracker.functions';
import { getStaffLegalDocument } from '@/lib/staff-legal.functions';
import { LegalText } from '@/components/LegalText';

export const Route = createFileRoute('/staff/legal')({
  beforeLoad: async () => { const { role } = await getStaffAccess(); if (!role) throw redirect({ to: '/staff' }); },
  loader: () => getStaffLegalDocument(),
  head: () => ({ meta: [{ title: 'Staff confidentiality | Trinova Wellness Centre' }, { name: 'description', content: 'Private staff breach plan and confidentiality agreement.' }, { property: 'og:title', content: 'Staff confidentiality | Trinova Wellness Centre' }, { property: 'og:description', content: 'Private staff legal documents.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow, noarchive' }] }),
  errorComponent: () => <p className="p-6">Private documents are unavailable. Please sign in again.</p>,
  notFoundComponent: () => <p className="p-6">Document not found.</p>,
  component: StaffLegalPage,
});
function StaffLegalPage() {
  const { text } = Route.useLoaderData();
  return <article className="mx-auto max-w-3xl space-y-6 px-5 py-10"><h1 className="text-3xl font-semibold text-cobalt">Staff legal documents</h1><LegalText text={text} /><Link to="/staff" className="btn btn-haze">Staff access</Link></article>;
}
