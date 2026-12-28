import { readChoice } from './consent';

/** The only GA4 setting. Keep unset until the clinic supplies its Measurement ID. */
export function getGa4MeasurementId(): string {
  const id = import.meta.env['VITE_GA4_MEASUREMENT_ID']?.trim() ?? '';
  return /^G-[A-Z0-9]+$/.test(id) ? id : '';
}

// Fail closed: new routes are excluded until reviewed. Never use search, hash or referrer.
export const GA4_SAFE_PAGES: Readonly<Record<string, string>> = {
  '/': 'Home', '/about': 'Our team', '/areas-served': 'Areas served',
  '/privacy': 'Privacy policy', '/legal': 'Legal documents', '/referral': 'Tell a friend',
};

export function mayLoadGa4(pathname: string, id = getGa4MeasurementId()): boolean {
  return Boolean(id && Object.hasOwn(GA4_SAFE_PAGES, pathname) && readChoice('analytics') === 'granted');
}

let frame: HTMLIFrameElement | null = null;
let currentPath = '';
let removeClicks: (() => void) | undefined;

/** Remove the entire isolated runtime, not just its script tag or consent flag. */
export function stopGa4() {
  removeClicks?.();
  removeClicks = undefined;
  frame?.remove();
  frame = null;
  currentPath = '';
}

export function syncGa4(pathname: string) {
  const id = getGa4MeasurementId();
  if (!mayLoadGa4(pathname, id) || document.querySelector('#main form')) {
    stopGa4();
    return;
  }
  if (frame && currentPath === pathname) return;
  stopGa4();
  currentPath = pathname;
  // Google runs only in this blank document: no parent forms, SPA history, or sensitive URLs.
  const node = document.createElement('iframe');
  node.hidden = true;
  node.title = 'Analytics';
  node.setAttribute('aria-hidden', 'true');
  node.referrerPolicy = 'no-referrer';
  node.src = '/ga4-frame.html';
  frame = node;
  const safeLocation = window.location.origin + pathname;
  node.addEventListener('load', () => {
    if (frame !== node || !mayLoadGa4(pathname, id) || window.location.pathname !== pathname) return;
    node.contentWindow?.postMessage({ type: 'ga4-init', id, page: safeLocation, title: GA4_SAFE_PAGES[pathname] }, window.location.origin);
  });
  document.body.appendChild(node);
  const click = (event: MouseEvent) => {
    if (!mayLoadGa4(pathname, id) || window.location.pathname !== pathname) { stopGa4(); return; }
    const target = event.target instanceof Element ? event.target.closest('a,button') : null;
    if (!target || target.closest('form,[role="dialog"]') || !target.closest('#main')) return;
    // Only a generic count: no labels, destinations, IDs, values, or user-provided contents.
    node.contentWindow?.postMessage({ type: 'ga4-click' }, window.location.origin);
  };
  document.addEventListener('click', click);
  removeClicks = () => document.removeEventListener('click', click);
}
