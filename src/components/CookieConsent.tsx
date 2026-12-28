import { useEffect, useRef, useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import {
  needsAnswer,
  onConsentChange,
  readChoice,
  saveChoices,
  type Purpose,
} from '@/lib/consent';
import { getGa4MeasurementId } from '@/lib/google-analytics';
import { syncMetaPixelConsent, trackMetaPageView } from '@/lib/meta-pixel';

const PURPOSES: Purpose[] = getGa4MeasurementId() ? ['analytics', 'advertising'] : ['advertising'];
const OPEN_SETTINGS_EVENT = 'trinova-open-cookie-settings';

export function openCookieSettings() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
  }
}

function isGpcActive(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  );
}

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

export function CookieConsent() {
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const isPrivacyPage = pathname === '/privacy';
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [analyticsOn, setAnalyticsOn] = useState(false);
  const [advertisingOn, setAdvertisingOn] = useState(false);
  const [gpc, setGpc] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const syncFormState = () => {
    const gpcNow = isGpcActive();
    setGpc(gpcNow);
    setAnalyticsOn(!gpcNow && readChoice('analytics') === 'granted');
    setAdvertisingOn(!gpcNow && readChoice('advertising') === 'granted');
  };

  // Initial consent check, Meta Pixel sync, and cross-tab listener
  useEffect(() => {
    let active = true;
    syncFormState();
    void needsAnswer(PURPOSES).then((needed) => {
      if (active) setShowBanner(needed);
    });
    void syncMetaPixelConsent(pathnameRef.current);

    const unsub = onConsentChange(() => {
      syncFormState();
      void needsAnswer(PURPOSES).then((needed) => {
        if (active) setShowBanner(needed);
      });
      void syncMetaPixelConsent(pathnameRef.current);
    });

    const onOpenSettings = () => {
      syncFormState();
      setShowSettings(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, onOpenSettings);
    return () => {
      active = false;
      unsub();
      window.removeEventListener(OPEN_SETTINGS_EVENT, onOpenSettings);
    };
  }, []);

  // Track SPA route changes via Meta Pixel when permitted
  useEffect(() => {
    void trackMetaPageView(pathname);
  }, [pathname]);

  const isModalOpen = showSettings || (showBanner && !isPrivacyPage);
  const isBottomPanelOpen = showBanner && isPrivacyPage && !showSettings;

  // Inert + scroll lock + focus trap when modal dialog is open
  useEffect(() => {
    const shell = document.getElementById('app-shell');
    if (!isModalOpen) {
      if (shell) shell.inert = false;
      document.body.style.overflow = '';
      return;
    }
    if (shell) shell.inert = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const node = dialogRef.current;
    if (node) {
      const focusables = getFocusable(node);
      (focusables[0] ?? node).focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showSettings && !showBanner) {
        setShowSettings(false);
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = getFocusable(dialogRef.current);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (shell) shell.inert = false;
      document.body.style.overflow = prevOverflow;
    };
  }, [isModalOpen, showSettings, showBanner]);

  // Pad page bottom on /privacy so the non-blocking banner never covers the end of the policy
  useEffect(() => {
    const shell = document.getElementById('app-shell');
    if (!isBottomPanelOpen || !panelRef.current || !shell) {
      if (shell) shell.style.paddingBottom = '';
      return;
    }
    const updatePadding = () => {
      if (panelRef.current) {
        shell.style.paddingBottom = `${panelRef.current.offsetHeight + 16}px`;
      }
    };
    updatePadding();
    const observer = new ResizeObserver(updatePadding);
    observer.observe(panelRef.current);
    return () => {
      observer.disconnect();
      shell.style.paddingBottom = '';
    };
  }, [isBottomPanelOpen]);

  const handleAcceptAll = () => {
    saveChoices({ ...(getGa4MeasurementId() ? { analytics: 'granted' as const } : {}), advertising: 'granted' });
    setShowBanner(false);
    setShowSettings(false);
  };

  const handleRejectAll = () => {
    saveChoices({ analytics: 'denied', advertising: 'denied' });
    setShowBanner(false);
    setShowSettings(false);
  };

  const handleSaveSettings = () => {
    saveChoices({
      ...(getGa4MeasurementId() ? { analytics: gpc ? 'denied' as const : analyticsOn ? 'granted' as const : 'denied' as const } : {}),
      advertising: gpc ? 'denied' : advertisingOn ? 'granted' : 'denied',
    });
    setShowBanner(false);
    setShowSettings(false);
  };

  if (!showBanner && !showSettings) return null;

  const equalBtnCls =
    'flex-1 rounded-md bg-trinova-blue px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#002270] focus:outline-none focus:ring-2 focus:ring-trinova-blue focus:ring-offset-2 cursor-pointer';

  const bannerContent = (
    <div className="space-y-4">
      <div className="space-y-2">
        <h2 id="cookie-consent-title" className="font-heading text-lg font-bold text-slate-900">
          Your privacy choices
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {getGa4MeasurementId() ? 'If you accept analytics cookies, we measure visits and clicks on eligible pages. ' : ''}
          If you accept advertising cookies, we use them to measure our ads. This helps us measure our advertising.{' '}
          <Link to="/privacy" className="font-semibold text-trinova-blue underline hover:text-[#002270]">
            Privacy Policy
          </Link>
        </p>
      </div>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="flex flex-1 gap-2.5">
          <button type="button" onClick={handleRejectAll} className={equalBtnCls}>
            Reject all
          </button>
          <button type="button" onClick={handleAcceptAll} className={equalBtnCls}>
            Accept all
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            syncFormState();
            setShowSettings(true);
          }}
          className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 underline hover:text-slate-900 cursor-pointer"
        >
          Cookie settings
        </button>
      </div>
    </div>
  );

  if (isBottomPanelOpen) {
    return (
      <div
        ref={panelRef}
        role="region"
        aria-labelledby="cookie-consent-title"
        className="fixed bottom-0 inset-x-0 z-50 border-t border-slate-200 bg-white shadow-lg"
      >
        <div className="max-w-4xl mx-auto px-4 py-4 sm:px-6">{bannerContent}</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-consent-title"
        tabIndex={-1}
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none"
      >
        {showSettings ? (
          <div className="space-y-5">
            <div>
              <h2 id="cookie-consent-title" className="font-heading text-lg font-bold text-slate-900">
                Cookie settings
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Choose which optional categories you allow. Read our{' '}
                <Link
                  to="/privacy"
                  onClick={() => {
                    if (!showBanner) setShowSettings(false);
                  }}
                  className="font-semibold text-trinova-blue underline"
                >
                  Privacy Policy
                </Link>{' '}
                for details.
              </p>
            </div>

            {gpc && (
              <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700">
                Your browser&apos;s Global Privacy Control signal is active, so optional analytics
                and advertising cookies are turned off.
              </p>
            )}

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              <div className="flex items-start justify-between gap-4 py-3.5">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Necessary</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Required for core site functions, security, and remembering your privacy choices.
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold text-slate-500">Always on</span>
              </div>

              {getGa4MeasurementId() && <div className="flex items-start justify-between gap-4 py-3.5">
                <div>
                  <label htmlFor="consent-analytics" className="text-sm font-semibold text-slate-900">
                    Analytics, provided by Google Analytics
                  </label>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Measures visits and clicks to help us improve the website. In Canada, it runs only if you accept.
                  </p>
                </div>
                <input
                  id="consent-analytics"
                  type="checkbox"
                  role="switch"
                  checked={analyticsOn}
                  disabled={gpc}
                  onChange={(e) => setAnalyticsOn(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#0033A0] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>}

              <div className="flex items-start justify-between gap-4 py-3.5">
                <div>
                  <label htmlFor="consent-advertising" className="text-sm font-semibold text-slate-900">
                    Advertising, provided by Meta
                  </label>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Uses advertising cookies to measure page views and ad conversions.
                  </p>
                </div>
                <input
                  id="consent-advertising"
                  type="checkbox"
                  role="switch"
                  checked={advertisingOn}
                  disabled={gpc}
                  onChange={(e) => setAdvertisingOn(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#0033A0] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {!showBanner && (
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveSettings}
                className="rounded-md bg-trinova-blue px-4 py-2 text-sm font-semibold text-white hover:bg-[#002270] cursor-pointer"
              >
                Save preferences
              </button>
            </div>
          </div>
        ) : (
          bannerContent
        )}
      </div>
    </div>
  );
}