import { pageHead } from '@/lib/seo';
import { createFileRoute } from "@tanstack/react-router";
import { OsteopathyLandingPage } from "@/site/pages/OsteopathyLandingPage";

// Paid-ads landing page. Kept out of the sitemap and search results so it
// does not compete with /services/osteopathy.
export const Route = createFileRoute("/osteopathy")({
  head: () => {
    const head = pageHead('/osteopathy');
    return { ...head, meta: [...head.meta, { name: 'robots', content: 'noindex, follow' }] };
  },
  component: OsteopathyLandingPage,
});