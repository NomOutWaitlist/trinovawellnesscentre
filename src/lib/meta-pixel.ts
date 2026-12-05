import { canTrack } from './consent';

export const DEFAULT_META_PIXEL_ID = '1999244448094733';

export function getMetaPixelId(): string {
  const envId = (import.meta.env as Record<string, string | undefined>)['VITE_META_PIXEL_ID'];
  return envId?.trim() || DEFAULT_META_PIXEL_ID;
}

export interface FbqFunction {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: FbqFunction;
  loaded: boolean;
  version: string;
}

interface MetaWindow extends Window {
  fbq?: FbqFunction;
  _fbq?: FbqFunction;
}

let initialized = false;
let consentGranted = false;
let lastTrackedPath: string | null = null;

export function isPrivateTrackingPath(pathname: string): boolean {
  return pathname === '/staff' || pathname.startsWith('/staff/') || pathname === '/portal';
}

function ensurePixelScript(): FbqFunction {
  const win = window as MetaWindow;
  if (!win.fbq) {
    const fbq: FbqFunction = function (...args: unknown[]) {
      if (fbq.callMethod) {
        fbq.callMethod.apply(fbq, args);
      } else {
        fbq.queue.push(args);
      }
    } as FbqFunction;
    if (!win._fbq) win._fbq = fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    win.fbq = fbq;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    const first = document.getElementsByTagName('script')[0];
    if (first?.parentNode) {
      first.parentNode.insertBefore(script, first);
    } else {
      document.head.appendChild(script);
    }
  }
  return win.fbq;
}

/**
 * Synchronizes Meta Pixel with the visitor's advertising consent choice.
 * Never loads or initializes Pixel before advertising permission resolves true.
 */
export async function syncMetaPixelConsent(pathname: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const permitted = await canTrack('advertising');
  const win = window as MetaWindow;

  if (!permitted) {
    if (initialized && consentGranted && win.fbq) {
      win.fbq('consent', 'revoke');
    }
    consentGranted = false;
    return false;
  }

  if (isPrivateTrackingPath(pathname)) return false;

  const fbq = ensurePixelScript();
  if (!initialized) {
    initialized = true;
    consentGranted = true;
    fbq('init', getMetaPixelId(), {}, { agent: 'lovable' });
    fbq('track', 'PageView');
    lastTrackedPath = pathname;
    return true;
  }

  if (!consentGranted) {
    consentGranted = true;
    fbq('consent', 'grant');
    fbq('track', 'PageView');
    lastTrackedPath = pathname;
  }
  return true;
}

/** Fires PageView on client-side route transitions when permitted and not private. */
export async function trackMetaPageView(pathname: string): Promise<boolean> {
  if (typeof window === 'undefined' || isPrivateTrackingPath(pathname)) return false;
  const permitted = await canTrack('advertising');
  if (!permitted) return false;

  if (!initialized || !consentGranted) {
    return syncMetaPixelConsent(pathname);
  }

  if (lastTrackedPath === pathname) return false;
  const win = window as MetaWindow;
  if (!win.fbq) return false;
  win.fbq('track', 'PageView');
  lastTrackedPath = pathname;
  return true;
}

/**
 * Fires a Meta Lead conversion event without sending any form or health data.
 * Uses a stable eventID per submission for deduplication.
 */
export async function trackMetaLead(eventId: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const permitted = await canTrack('advertising');
  if (!permitted) return false;

  if (!initialized || !consentGranted) {
    const ready = await syncMetaPixelConsent(window.location.pathname);
    if (!ready) return false;
  }

  const win = window as MetaWindow;
  if (!win.fbq) return false;
  win.fbq('track', 'Lead', {}, { eventID: eventId });
  return true;
}

/** Test helper to reset module state between unit tests. */
export function __resetMetaPixelForTests() {
  initialized = false;
  consentGranted = false;
  lastTrackedPath = null;
}