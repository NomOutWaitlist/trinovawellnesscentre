import { pageHead } from '@/lib/seo';
import { createFileRoute } from "@tanstack/react-router";
import { AreasServedPage } from "@/site/pages/AreasServedPage";

export const Route = createFileRoute("/areas-served")({
  head: () => pageHead('/areas-served'),
  component: AreasServedPage,
});
