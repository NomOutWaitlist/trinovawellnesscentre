import { afterEach, describe, expect, it, vi } from 'vitest';

const { session } = vi.hoisted(() => ({ session: vi.fn() }));

// Exercise the handler's own authorization, independent of the page guard.
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => ({ handler: (handler: () => Promise<unknown>) => handler }),
}));
vi.mock('@/lib/work-tracker.server', () => ({ staffSession: session }));

import { getStaffLegalDocument } from '@/lib/staff-legal.functions';

describe('Private staff legal documents', () => {
  afterEach(() => vi.clearAllMocks());

  it('rejects callers without a verified staff role', async () => {
    for (const role of [undefined, 'visitor', 'admin']) {
      session.mockResolvedValue({ data: { role } });
      await expect(getStaffLegalDocument()).rejects.toThrow('Access denied');
    }
  });

  it.each(['owner', 'employee'])('returns formatted documents to verified %s staff', async role => {
    session.mockResolvedValue({ data: { role } });
    const document = await getStaffLegalDocument();
    expect(document.html).toContain('<h2>Privacy breach plan and staff confidentiality</h2>');
    expect(document.html).toContain('<h2>Staff and contractor confidentiality agreement</h2>');
    expect(document.html).toContain('<table>');
  });

  it('does not return documents when session verification fails', async () => {
    session.mockRejectedValue(new Error('Session verification failed'));
    await expect(getStaffLegalDocument()).rejects.toThrow('Session verification failed');
  });
});