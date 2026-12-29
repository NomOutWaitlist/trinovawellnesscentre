import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { saveChoices } from '@/lib/consent';
import { getGa4MeasurementId, mayLoadGa4, stopGa4, syncGa4 } from '@/lib/google-analytics';

describe('GA4 privacy rules', () => {
  beforeEach(() => {
    stopGa4(); localStorage.clear(); document.body.innerHTML = '<main id="main"></main>';
    window.history.replaceState({}, '', '/');
    vi.stubEnv('VITE_GA4_MEASUREMENT_ID', 'G-TEST123');
    Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: false });
  });
  afterEach(() => { stopGa4(); vi.unstubAllEnvs(); });
  it('loads nothing when the Measurement ID is empty, even with consent', () => {
    vi.stubEnv('VITE_GA4_MEASUREMENT_ID', ''); saveChoices({ analytics: 'granted' }); syncGa4('/');
    expect(getGa4MeasurementId()).toBe(''); expect(document.querySelector('iframe')).toBeNull();
  });
  it('requires explicit analytics acceptance, not advertising acceptance', () => {
    saveChoices({ advertising: 'granted' }); syncGa4('/');
    expect(mayLoadGa4('/')).toBe(false); expect(document.querySelector('iframe')).toBeNull();
  });
  it('starts only an isolated frame after analytics acceptance', () => {
    saveChoices({ analytics: 'granted' }); syncGa4('/');
    expect(document.querySelector('iframe')?.getAttribute('src')).toBe('/ga4-frame.html');
    expect(document.querySelector('script')).toBeNull();
  });
  it('removes the entire runtime on withdrawal', () => {
    saveChoices({ analytics: 'granted' }); syncGa4('/'); expect(document.querySelector('iframe')).not.toBeNull();
    saveChoices({ analytics: 'denied' }); syncGa4('/'); expect(document.querySelector('iframe')).toBeNull();
  });
  it('respects Global Privacy Control even after acceptance', () => {
    saveChoices({ analytics: 'granted' });
    Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: true });
    syncGa4('/'); expect(mayLoadGa4('/')).toBe(false); expect(document.querySelector('iframe')).toBeNull();
  });
  it('excludes every sensitive or unreviewed route and tears down on navigation', () => {
    saveChoices({ analytics: 'granted' });
    for (const path of ['/book', '/coverage', '/services', '/services/massage', '/conditions/anxiety', '/osteopathy', '/contact', '/staff', '/staff/legal', '/portal', '/new-page']) {
      syncGa4('/'); expect(document.querySelector('iframe')).not.toBeNull();
      expect(mayLoadGa4(path)).toBe(false); syncGa4(path); expect(document.querySelector('iframe')).toBeNull();
    }
  });
  it('excludes a form even on an otherwise safe page', () => {
    saveChoices({ analytics: 'granted' }); document.querySelector('#main')!.innerHTML = '<form><input value="private" /></form>';
    syncGa4('/'); expect(document.querySelector('iframe')).toBeNull();
  });
  it('sends only a safe path with no query, hash, referrer, or form contents', () => {
    saveChoices({ analytics: 'granted' }); window.history.replaceState({}, '', '/?service=anxiety#private');
    syncGa4('/'); const frame = document.querySelector('iframe')!;
    const post = vi.spyOn(frame.contentWindow!, 'postMessage'); frame.dispatchEvent(new Event('load'));
    expect(post).toHaveBeenCalledWith({ type: 'ga4-init', id: 'G-TEST123', page: window.location.origin + '/', title: 'Home' }, window.location.origin);
  });
});
