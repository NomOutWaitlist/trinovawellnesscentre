import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { BASE_SERVICES } from '@/site/data/services';
import { PROGRAM_PATHS, serviceHead } from '@/lib/seo';
import { ServiceDetailPage } from '@/site/pages/ServiceDetailPage';

export const Route = createFileRoute('/services/$serviceId')({
  loader: ({ params }) => {
    const program = PROGRAM_PATHS[params.serviceId];
    if (program) throw redirect({ to: program, statusCode: 301 });
    const service = BASE_SERVICES.find(item => item.id === params.serviceId);
    if (!service) throw notFound();
    return service;
  },
  head: ({ loaderData }) => loaderData ? serviceHead(loaderData) : {
    meta: [{ title: 'Service unavailable | Trinova Wellness Centre' }, { name: 'robots', content: 'noindex' }],
  },
  component: Page,
});

function Page() {
  return <ServiceDetailPage service={Route.useLoaderData()} />;
}