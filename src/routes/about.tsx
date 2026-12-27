import { pageHead } from '@/lib/seo';
import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/site/pages/AboutPage";

export const Route = createFileRoute("/about")({
  head: () => pageHead('/about'),
  component: AboutPage,
});
