import { createFileRoute } from '@tanstack/react-router';
import { pageHead } from '@/lib/seo';
import { CoveragePage } from '@/site/pages/CoveragePage';

export const Route = createFileRoute('/coverage')({
  validateSearch: (search: Record<string, unknown>): { service?: string } => ({
    ...(typeof search['service'] === 'string' ? { service: search['service'] } : {}),
  }),
  head: () => pageHead('/coverage'),
  component: Page,
});

function Page() {
  const { service } = Route.useSearch();
  return <CoveragePage key={service ?? 'all'} initialService={service} />;
}