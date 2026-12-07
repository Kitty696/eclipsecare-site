import { Suspense, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Phone } from 'lucide-react';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import AccessibilityMenu from './AccessibilityMenu';
import LogoMark from './LogoMark';
import PageErrorBoundary from './PageErrorBoundary';
import { Loading } from './account/ui';
import { applyPageMeta } from '../lib/meta';
import { site } from '../config/site';

/**
 * The frame around the signed-in pages (sign in, the participant portal, admin).
 *
 * It is separate from the public site's frame on purpose: the sign-in and
 * database code is only downloaded when someone comes here, and the portal
 * gets a quieter header with just what a signed-in person needs.
 */
export default function AccountArea() {
  return (
    <AuthProvider>
      <AccountFrame />
    </AuthProvider>
  );
}

function AccountFrame() {
  const { pathname } = useLocation();
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const inAdmin = pathname.startsWith('/admin');

  useEffect(() => applyPageMeta(pathname), [pathname]);

  const handleSignOut = async () => {
    await signOut();
    // The portal and admin pages send a signed-out person to the sign-in page themselves.
    const guarded = pathname.startsWith('/portal') || pathname.startsWith('/admin');
    if (!guarded) navigate('/login', { replace: true, state: { signedOut: true } });
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>

      <nav aria-label="Quick links" className="no-print bg-primary-900 text-sm text-primary-100">
        <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
          <Link to="/" className="flex items-center gap-1.5 whitespace-nowrap hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to the website
          </Link>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <AccessibilityMenu />
            <Link to="/emergency" className="whitespace-nowrap font-semibold text-white underline decoration-accent-400 decoration-2 hover:text-accent-200">
              In an emergency
            </Link>
            <a href={site.phoneHref} className="hidden items-center gap-1.5 whitespace-nowrap hover:text-white sm:flex">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {site.phone}
            </a>
          </div>
        </div>
      </nav>

      <header className="border-b border-gray-200 bg-white">
        <div className="header-row page-container flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <Link to={user ? '/portal' : '/'} className="flex min-w-0 items-center gap-3 rounded-lg">
            <LogoMark className="brand-mark h-11 w-11 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="brand-word block text-[1.35rem] font-bold leading-none tracking-tight text-primary-900">Eclipsecare</span>
              <span className="mt-1 block text-sm font-semibold text-gray-600">{inAdmin ? 'Admin' : 'Participant portal'}</span>
              <span className="sr-only">{user ? ', portal home' : ', website home'}</span>
            </span>
          </Link>

          {user && (
            <div className="flex items-center gap-4">
              {profile && <span className="hidden max-w-[16rem] truncate text-gray-700 md:block">Signed in as {profile.full_name}</span>}
              <button type="button" onClick={handleSignOut} className="btn-quiet shrink-0 border border-gray-300 text-gray-900 hover:bg-gray-100">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>

      {/* At least a screen tall, so the footer sits below the fold and does not jump while a page loads. */}
      <main id="main" tabIndex={-1} className="min-h-screen flex-1">
        <PageErrorBoundary key={pathname.split('/')[1]}>
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </PageErrorBoundary>
      </main>

      <footer className="no-print border-t border-gray-200 bg-white text-sm text-gray-600">
        <div className="page-container flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-5">
          <p>
            {site.legalName}. Call{' '}
            <a href={site.phoneHref} className="link">
              {site.phone}
            </a>{' '}
            or email{' '}
            <a href={site.emailHref} className="link">
              {site.email}
            </a>
            .
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            <li>
              <Link to="/privacy-policy" className="underline hover:text-gray-900">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link to="/terms-of-use" className="underline hover:text-gray-900">
                Website terms
              </Link>
            </li>
            <li>
              <Link to="/feedback-and-complaints" className="underline hover:text-gray-900">
                Feedback and complaints
              </Link>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
