import { createServerFn } from '@tanstack/react-start';

export const getStaffLegalDocument = createServerFn({ method: 'GET' }).handler(async () => {
  const { staffSession } = await import('./work-tracker.server');
  const session = await staffSession();
  if (session.data.role !== 'owner' && session.data.role !== 'employee') throw new Error('Access denied. Please sign in.');
  const { STAFF_LEGAL_HTML } = await import('./staff-legal.server');
  return { html: STAFF_LEGAL_HTML };
});
