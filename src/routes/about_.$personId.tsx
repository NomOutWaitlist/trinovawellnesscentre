import { createFileRoute, notFound } from '@tanstack/react-router';
import { personHead } from '@/lib/seo';
import { PRACTITIONERS } from '@/site/data/clinicData';
import { PractitionerPage } from '@/site/pages/PractitionerPage';

export const Route = createFileRoute('/about_/$personId')({
  loader: ({ params }) => {
    const person = PRACTITIONERS.find((p) => p.id === params.personId);
    if (!person) throw notFound();
    return person;
  },
  head: ({ loaderData }) => loaderData ? personHead(loaderData) : {
    meta: [{ title: 'Practitioner not found | Trinova Wellness Centre' }, { name: 'robots', content: 'noindex' }],
  },
  component: Page,
});

function Page() {
  return <PractitionerPage person={Route.useLoaderData()} />;
}
