<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Trinova screens live in src/site with thin TanStack routes; src/site/app owns shared navigation and artwork so the uploaded redesign remains consistent without replacing provider or authorization code.
- Form submissions (bookings, referrals, contact) are stored in the browser only, matching the original site; move to Lovable Cloud if shared data is needed.

- Render all Trinova logo placements through the shared TrinovaLogo component using public/trinova-logo.webp; preserve existing public images and use imported Lovable asset pointers for new uploaded photos so media stays outside the repository and works on Vercel.
- Booking emails go through src/lib/booking-email.functions.ts calling Resend directly with RESEND_API_KEY (optional RESEND_FROM, CLINIC_NOTIFY_EMAIL); keeps email working off-platform.
- Staff tracking uses unlisted /staff routes without public chrome, server-verified role PINs, encrypted HttpOnly sessions, and a token-protected Google Apps Script; enforce access again in every data function because hiding links is not authorization.
- The Google script provides durable login throttling and idempotent work writes; reject missing credentials and never fall back to browser-only work storage or unauthenticated sheet reads.
- Nitro targets Vercel for external deployments; Lovable's managed build overrides the target for its own hosting.
- Public route heads use src/lib/seo.ts and shared clinic/service data for a single self-referencing canonical and linked JSON-LD graph; never invent ratings, prices, medical credentials, coordinates or content dates.
- Service detail routes read the same browser-safe service catalog as the services directory, and the services parent renders Outlet for detail paths so search content cannot drift from the displayed service.
- Private portal and staff paths stay out of the sitemap and emit noindex; crawler restrictions never replace authorization.

- GA4 uses a blank isolated frame on a strict safe-page allowlist, torn down before navigation or consent withdrawal; never attach Google tags to the app document, so automatic events cannot observe sensitive pages.
- Public legal documents come from the supplied PDF; staff breach-plan text stays in a server-only module and is returned only after the existing staff session is verified.
