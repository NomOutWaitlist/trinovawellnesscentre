import { pageHead } from '@/lib/seo';
import { createFileRoute } from "@tanstack/react-router";
import { BalanceProgramPage } from "@/site/pages/BalanceProgramPage";

export const Route = createFileRoute("/programs/balance")({
  head: () => pageHead('/programs/balance'),
  component: BalanceProgramPage,
});
