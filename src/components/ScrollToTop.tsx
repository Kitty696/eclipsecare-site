import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Keeps the reader oriented when the page changes: goes to the top of a new
 * page, or to the section named in the link (for example /contact#message),
 * and moves keyboard and screen-reader focus to the new content.
 */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const firstRender = useRef(true);

  useEffect(() => {
    let tries = 0;
    let timer: number | undefined;

    const go = () => {
      if (hash) {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          target.focus?.({ preventScroll: true });
          return;
        }
        // The page may still be loading: try again for a moment.
        if (tries++ < 20) timer = window.setTimeout(go, 100);
        return;
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      if (!firstRender.current) document.getElementById('main')?.focus({ preventScroll: true });
    };

    go();
    firstRender.current = false;
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}

export default ScrollToTop;
