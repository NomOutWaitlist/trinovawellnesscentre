import { pageHead } from '@/lib/seo';
import { createFileRoute } from "@tanstack/react-router";
import { ReferralPage } from "@/site/pages/ReferralPage";

export const Route = createFileRoute("/referral")({
  head: () => pageHead('/referral'),
  component: ReferralPage,
});
