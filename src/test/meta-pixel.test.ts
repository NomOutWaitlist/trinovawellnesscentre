import { describe, it, expect, beforeEach, vi } from 'vitest';
import { saveChoices } from '@/lib/consent';
import {
  DEFAULT_META_PIXEL_ID,
  syncMetaPixelConsent,
  trackMetaLead,
  trackMetaPageView,
  __resetMetaPixelForTests,
} from '@/lib/meta-pixel';

describe('Meta Pixel consent gating and Lead tracking', () => {
  beforeEach(() => {
    __resetMetaPixelForTests();
    localStorage.clear();
    document.head.innerHTML = '';
    delete (window as unknown as { fbq?: unknown }).fbq;
    delete (window as unknown as { _fbq?: unknown })._fbq;
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
  });

  it('does not initialize or fire Lead before advertising consent is granted', async () => {
    expect(await syncMetaPixelConsent('/osteopathy')).toBe(false);
    expect(await trackMetaLead('TRN-1001')).toBe(false);
    expect((window as unknown as { fbq?: unknown }).fbq).toBeUndefined();
  });

  it('initializes with pixel 1999244448094733 and fires Lead with eventID after advertising acceptance', async () => {
    saveChoices({ analytics: 'granted', advertising: 'granted' });
    expect(await syncMetaPixelConsent('/osteopathy')).toBe(true);

    const fbq = (window as unknown as { fbq?: { queue: unknown[][] } }).fbq;
    expect(fbq).toBeDefined();
    expect(fbq?.queue[0]).toEqual(['init', DEFAULT_META_PIXEL_ID, {}, { agent: 'lovable' }]);
    expect(fbq?.queue[1]).toEqual(['track', 'PageView']);

    expect(await trackMetaLead('TRN-2026-01')).toBe(true);
    expect(fbq?.queue[2]).toEqual(['track', 'Lead', {}, { eventID: 'TRN-2026-01' }]);
  });

  it('revokes consent immediately and blocks subsequent Lead/PageView events', async () => {
    saveChoices({ advertising: 'granted' });
    await syncMetaPixelConsent('/');
    const fbq = (window as unknown as { fbq?: { queue: unknown[][] } }).fbq;

    saveChoices({ advertising: 'denied' });
    expect(await syncMetaPixelConsent('/osteopathy')).toBe(false);
    expect(fbq?.queue[2]).toEqual(['consent', 'revoke']);

    expect(await trackMetaLead('TRN-BLOCKED')).toBe(false);
    expect(await trackMetaPageView('/book')).toBe(false);
    expect(fbq?.queue.length).toBe(3);
  });

  it('never tracks on private /staff or /portal routes', async () => {
    saveChoices({ advertising: 'granted' });
    expect(await syncMetaPixelConsent('/staff/log')).toBe(false);
    expect(await trackMetaPageView('/portal')).toBe(false);
    expect((window as unknown as { fbq?: unknown }).fbq).toBeUndefined();
  });
});