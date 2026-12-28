import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { useRouterState } from "@tanstack/react-router";
import { AppShell } from "@/site/app/AppShell";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { CookieConsent, openCookieSettings } from "@/components/CookieConsent";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

const CONSENT_DEFAULTS_SCRIPT = `window.consentAskEverywhere = false;
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
var outsideConsentRegions = window.consentAskEverywhere === true ? "denied" : "granted";
gtag("consent", "default", {
  analytics_storage: "denied",
  ad_storage: outsideConsentRegions,
  ad_user_data: outsideConsentRegions,
  ad_personalization: outsideConsentRegions,
});
gtag("consent", "default", {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  wait_for_update: 500,
  region:
    "AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PL,PT,RO,SK,SI,ES,SE,IS,LI,NO,GB,CH,RE,GP,MQ,GF,YT,MF,AX,CA-QC".split(
      ",",
    ),
});
(function () {
  var signals = {
    analytics: ["analytics_storage"],
    advertising: ["ad_storage", "ad_user_data", "ad_personalization"],
  };
  for (var purpose in signals) {
    var choice = null;
    try {
      var saved = JSON.parse(localStorage.getItem("cookie_consent_" + purpose) || "null");
      if (
        saved &&
        (saved.choice === "denied" || (saved.choice === "granted" && Date.now() - saved.at < 365 * 86400000))
      ) {
        choice = saved.choice;
      }
    } catch (e) {}
    if (navigator.globalPrivacyControl === true) choice = "denied";
    if (!choice) continue;
    var update = {};
    signals[purpose].forEach(function (signal) {
      update[signal] = choice;
    });
    gtag("consent", "update", update);
  }
})();`;

function NotFoundComponent() {
  return (
    <div className="mx-auto max-w-md px-5 py-20 text-center">
      <title>Page not found | Trinova Wellness Centre</title>
      <h1 className="text-4xl font-semibold text-cobalt">We can’t find that page</h1>
      <p className="mt-3 text-base text-muted-foreground">
        It may have moved. Head home, or call us at (905) 495-7748 and we’ll point you the right way.
      </p>
      <Link to="/" className="btn btn-pine mt-7">Go home</Link>
      <div><button type="button" onClick={openCookieSettings} className="mt-6 underline">Cookie settings</button></div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="mx-auto max-w-md px-5 py-20 text-center">
      <h1 className="text-4xl font-semibold text-cobalt">This page didn’t load</h1>
      <p className="mt-3 text-base text-muted-foreground">
        Something went wrong on our end. Try again, or call us at (905) 495-7748 to book by phone.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="btn btn-pine"
        >
          Try again
        </button>
        <a href="/" className="btn btn-haze">Go home</a>
      </div>
      <button type="button" onClick={openCookieSettings} className="mt-6 text-[0.9375rem] text-muted-foreground underline underline-offset-4">
        Cookie settings
      </button>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#ffffff" },
      { name: "apple-mobile-web-app-title", content: "Trinova" },
      { name: "author", content: "Trinova Wellness Centre" },
      { name: "google-site-verification", content: "BS-vlw_PRCqCPqwlR8byil4sa_KK9323EF0RiwGo1_U" },
      { property: "og:site_name", content: "Trinova Wellness Centre" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png?v=2", type: "image/png", sizes: "192x192" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      // Phones use Figtree alone, so only laptops fetch the second typeface early.
      { rel: "preload", href: "/__l5e/assets-v1/053765f4-3b64-4520-9ca4-ee38ce19d9d5/redesign-gabarito-latin-wght-normal.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous", media: "(min-width: 1024px)" },
      { rel: "preload", href: "/__l5e/assets-v1/d7bc64fd-d7f6-4fe3-86e3-3f73036a4b4a/redesign-figtree-latin-wght-normal.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
    ],
    scripts: [{ children: CONSENT_DEFAULTS_SCRIPT }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en-CA">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <div id="app-shell">
        <SiteChrome />
      </div>
      <CookieConsent />
      <GoogleAnalytics />
    </QueryClientProvider>
  );
}

function SiteChrome() {
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  // Ad landing pages render their own slim header and footer.
  if (pathname === '/osteopathy') {
    return <Outlet />;
  }
  if (pathname === '/staff' || pathname.startsWith('/staff/')) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <div className="flex-1"><Outlet /></div>
        <footer className="py-4 text-center text-xs text-muted-foreground">
          <button type="button" onClick={openCookieSettings} className="underline hover:text-foreground cursor-pointer">
            Cookie settings
          </button>
        </footer>
      </div>
    );
  }
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
