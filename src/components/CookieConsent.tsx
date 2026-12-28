import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { hasActionBar } from './MobileActionBar';

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
}

const CONSENT_STORAGE_KEY = 'cookie_consent_given';
const SESSION_ID_KEY = 'analytics_session_id';

/**
 * A small notice pinned to the bottom of the page. It does not block the
 * site: people can read, call or book before making a choice.
 */
export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    try {
      if (!localStorage.getItem(CONSENT_STORAGE_KEY)) setShowBanner(true);
    } catch {
      /* Storage is unavailable (private browsing): stay out of the way. */
    }
  }, []);

  const getSessionId = (): string => {
    let sessionId = sessionStorage.getItem(SESSION_ID_KEY);
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
      sessionStorage.setItem(SESSION_ID_KEY, sessionId);
    }
    return sessionId;
  };

  const saveConsent = async (prefs: CookiePreferences) => {
    // Remember the choice on this device first, so the notice always closes.
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
      localStorage.setItem('analytics_enabled', prefs.analytics.toString());
    } catch {
      /* ignore */
    }
    setShowBanner(false);

    // Count the page they are on now. PageViewTracker counts the ones after it.
    if (prefs.analytics) import('../lib/visits').then(({ countVisit }) => countVisit()).catch(() => undefined);

    // Then keep a record of the consent, without holding up the reader.
    try {
      const { supabase } = await import('../lib/supabase');
      const {
        data: { user },
      } = await supabase.auth.getUser();
      await supabase.from('cookie_consents').insert({
        user_id: user?.id || null,
        session_id: getSessionId(),
        necessary_cookies: prefs.necessary,
        analytics_cookies: prefs.analytics,
        marketing_cookies: prefs.marketing,
        preferences_cookies: prefs.preferences,
        user_agent: navigator.userAgent,
      });
    } catch (error) {
      console.error('Error saving cookie consent:', error);
    }
  };

  if (!showBanner) return null;

  return (
    <section
      aria-label="Cookie notice"
      className={`cookie-notice no-print fixed inset-x-0 bottom-0 z-50 border-t border-gray-300 bg-white shadow-2xl ${
        hasActionBar(pathname) ? 'above-bar' : ''
      }`}
    >
      <div className="page-container flex flex-col gap-3 py-3 sm:gap-4 sm:py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <p className="max-w-3xl text-sm text-gray-800 sm:text-[0.95rem]">
          This site uses only the cookies it needs to work. With your permission we also count visits, to help us improve it. No
          advertising cookies.{' '}
          <Link to="/privacy-policy" className="link">
            Privacy policy
          </Link>
        </p>
        <div className="grid flex-shrink-0 grid-cols-2 gap-3 sm:flex">
          <button
            type="button"
            className="btn-secondary px-3 max-sm:min-h-[2.75rem] max-sm:py-2 max-sm:text-sm"
            onClick={() => saveConsent({ necessary: true, analytics: false, marketing: false, preferences: false })}
          >
            Necessary only
          </button>
          <button
            type="button"
            className="btn-primary px-3 max-sm:min-h-[2.75rem] max-sm:py-2 max-sm:text-sm"
            onClick={() => saveConsent({ necessary: true, analytics: true, marketing: false, preferences: false })}
          >
            Allow counting
          </button>
        </div>
      </div>
    </section>
  );
}
