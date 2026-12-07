import { Link, useLocation } from 'react-router-dom';
import { CalendarDays, MessageSquareText, Phone } from 'lucide-react';
import CalendlyButton from './CalendlyButton';
import { site } from '../config/site';

/** The bar is left off the signed-in pages, where it would get in the way. */
export const hasActionBar = (pathname: string) =>
  !['/portal', '/admin', '/login', '/signup', '/analytics', '/forgot-password', '/reset-password'].some((p) => pathname.startsWith(p));

/**
 * On phones, the three ways to reach us stay within thumb reach at the
 * bottom of the screen.
 */
export default function MobileActionBar() {
  const { pathname } = useLocation();
  if (!hasActionBar(pathname)) return null;

  const item = 'flex min-h-[3.5rem] flex-1 flex-col items-center justify-center gap-0.5 text-sm font-semibold';

  return (
    <nav
      aria-label="Contact shortcuts"
      className="mobile-action-bar no-print fixed inset-x-0 bottom-0 z-30 flex border-t border-gray-300 bg-white pb-[env(safe-area-inset-bottom)] shadow-xl md:hidden"
    >
      <a href={site.phoneHref} className={`${item} text-primary-800`}>
        <Phone className="h-5 w-5" aria-hidden="true" />
        Call
      </a>
      <CalendlyButton className={`${item} bg-primary-700 text-white`}>
        <CalendarDays className="h-5 w-5" aria-hidden="true" />
        Book
      </CalendlyButton>
      <Link to="/contact#message" className={`${item} text-primary-800`}>
        <MessageSquareText className="h-5 w-5" aria-hidden="true" />
        Message
      </Link>
    </nav>
  );
}
