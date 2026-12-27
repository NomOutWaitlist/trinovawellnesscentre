import { pageHead } from '@/lib/seo';
import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { ServicesPage } from "@/site/pages/ServicesPage";

export const Route = createFileRoute("/services")({
  validateSearch: (s: Record<string, unknown>): { format?: 'virtual' } => (s["format"] === "virtual" ? { format: "virtual" } : {}),
  // A service page sits inside this route. Without this check both would add a canonical link, and search engines ignore a page that names two.
  head: ({ matches }) => (matches.some((m) => String(m.routeId) === '/services/$serviceId') ? {} : pageHead('/services')),
  component: Page,
});

function Page() {
  const { format } = Route.useSearch();
  // Read from the matches, not the address: the address changes before the next screen is ready, which
  // would blank this one just as the browser takes its picture for the transition.
  const showsService = useRouterState({ select: (state) => state.matches.some((m) => String(m.routeId) === "/services/$serviceId") });
  if (showsService) return <Outlet />;

  return <ServicesPage initialFormat={format ?? 'all'} />;
}
