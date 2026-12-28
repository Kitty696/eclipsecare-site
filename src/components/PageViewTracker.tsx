import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Records a page view each time the visitor moves to a new page, but only if
 * they accepted analytics cookies. Visitors who have not agreed never download
 * the analytics or database code at all.
 */
export default function PageViewTracker() {
  const { pathname } = useLocation();

  useEffect(() => {
    let allowed = false;
    try {
      allowed = localStorage.getItem('analytics_enabled') === 'true';
    } catch {
      /* storage unavailable: treat as not agreed */
    }
    if (!allowed) return;

    // Wait a moment so the new page has set its title before it is recorded.
    const timer = window.setTimeout(() => {
      import('../lib/analytics')
        .then(({ analytics }) => analytics.trackPageView({ page_path: pathname, page_title: document.title }))
        .catch(() => undefined);
      import('../lib/visits').then(({ countVisit }) => countVisit()).catch(() => undefined);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
