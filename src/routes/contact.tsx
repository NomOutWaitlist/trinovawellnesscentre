import { pageHead } from '@/lib/seo';
import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/site/pages/ContactPage";

export const Route = createFileRoute("/contact")({
  head: () => pageHead('/contact'),
  component: ContactPage,
});
