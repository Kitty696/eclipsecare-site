import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import MainNav from './MainNav';
import Footer from './Footer';
import MobileActionBar from './MobileActionBar';
import PageErrorBoundary from './PageErrorBoundary';
import Reveal from './Reveal';
import { applyPageMeta } from '../lib/meta';
import { pageTone } from '../config/pages';

/** Page frame shared by every page: skip link, header, content, footer, phone shortcuts. */
export default function Layout() {
  const { pathname } = useLocation();

  // The first page appears immediately; only later pages fade in.
  const firstPath = useRef(pathname);
  const arrivedHere = firstPath.current === pathname;
  useEffect(() => {
    if (!arrivedHere) firstPath.current = '';
  }, [arrivedHere]);

  useEffect(() => applyPageMeta(pathname), [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-white pb-14 md:pb-0">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <MainNav />
      {/* Re-keyed on each page so the new page fades in. */}
      <main id="main" key={pathname} data-tone={pageTone(pathname)} className={`flex-1 ${arrivedHere ? '' : 'page-enter'}`} tabIndex={-1}>
        <PageErrorBoundary>
          <Suspense fallback={<div className="min-h-[60vh]" role="status" aria-label="Loading page" />}>
            <Outlet />
            {/* Inside Suspense so it starts once the page itself has arrived. */}
            <Reveal />
          </Suspense>
        </PageErrorBoundary>
      </main>
      <Footer />
      <MobileActionBar />
    </div>
  );
}
