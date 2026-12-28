import { useEffect } from 'react';
import { useRouter, useRouterState } from '@tanstack/react-router';
import { onConsentChange } from '@/lib/consent';
import { stopGa4, syncGa4 } from '@/lib/google-analytics';

export function GoogleAnalytics() {
  const router = useRouter();
  const pathname = useRouterState({ select: s => s.location.pathname });
  useEffect(() => {
    syncGa4(pathname);
    const unsubscribeConsent = onConsentChange(() => syncGa4(window.location.pathname));
    // Tear down before any SPA navigation, before a sensitive page becomes visible.
    const unsubscribeNavigation = router.subscribe('onBeforeNavigate', stopGa4);
    return () => { unsubscribeConsent(); unsubscribeNavigation(); stopGa4(); };
  }, [pathname, router]);
  return null;
}
