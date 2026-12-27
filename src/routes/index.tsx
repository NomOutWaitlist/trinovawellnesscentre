import { pageHead } from '@/lib/seo';
import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/site/pages/HomePage";

export const Route = createFileRoute("/")({
  head: () => pageHead('/'),
  component: HomePage,
});
