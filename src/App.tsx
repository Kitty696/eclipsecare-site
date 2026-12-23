import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import Layout from './components/Layout';
import CookieConsent from './components/CookieConsent';
import PageViewTracker from './components/PageViewTracker';
import HomePage from './pages/HomePage';
import NotFound from './pages/NotFound';
import { redirects } from './config/redirects';

// The pages most visitors go to next. They are loaded on demand, then fetched
// quietly in the background once the home page has settled, so moving between
// them feels instant.
const publicPages = {
  Services: () => import('./pages/Services'),
  ServicePage: () => import('./pages/ServicePage'),
  Guides: () => import('./pages/Guides'),
  GuidePage: () => import('./pages/GuidePage'),
  GettingStarted: () => import('./pages/GettingStarted'),
  Referrals: () => import('./pages/Referrals'),
  About: () => import('./pages/About'),
  Contact: () => import('./pages/Contact'),
  YourRights: () => import('./pages/YourRights'),
  FeedbackAndComplaints: () => import('./pages/FeedbackAndComplaints'),
  QualityAndSafeguards: () => import('./pages/QualityAndSafeguards'),
  Emergency: () => import('./pages/Emergency'),
  PrivacyPolicy: () => import('./pages/PrivacyPolicy'),
  TermsOfUse: () => import('./pages/TermsOfUse'),
  EasyRead: () => import('./pages/EasyRead'),
  Accessibility: () => import('./pages/Accessibility'),
};

const Services = lazy(publicPages.Services);
const ServicePage = lazy(publicPages.ServicePage);
const Guides = lazy(publicPages.Guides);
const GuidePage = lazy(publicPages.GuidePage);
const GettingStarted = lazy(publicPages.GettingStarted);
const Referrals = lazy(publicPages.Referrals);
const About = lazy(publicPages.About);
const Contact = lazy(publicPages.Contact);
const YourRights = lazy(publicPages.YourRights);
const FeedbackAndComplaints = lazy(publicPages.FeedbackAndComplaints);
const QualityAndSafeguards = lazy(publicPages.QualityAndSafeguards);
const Emergency = lazy(publicPages.Emergency);
const PrivacyPolicy = lazy(publicPages.PrivacyPolicy);
const TermsOfUse = lazy(publicPages.TermsOfUse);
const EasyRead = lazy(publicPages.EasyRead);
const Accessibility = lazy(publicPages.Accessibility);

// Signed-in areas: only loaded when someone goes there. AccountArea carries the
// sign-in and database code, so none of it reaches visitors to the public pages.
const AccountArea = lazy(() => import('./components/AccountArea'));
const Portal = lazy(() => import('./pages/Portal'));
const Admin = lazy(() => import('./pages/Admin'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));

function App() {
  useEffect(() => {
    // Respect "data saver" settings: those visitors only download what they open.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    const preload = () => Object.values(publicPages).forEach((load) => load().catch(() => undefined));
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(preload, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(preload, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <ScrollToTop />
      {/* Only the signed-in area ever waits here; public pages arrive ready-made. */}
      <Suspense fallback={null}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:slug" element={<ServicePage />} />
            <Route path="/guides" element={<Guides />} />
            <Route path="/guides/:slug" element={<GuidePage />} />
            <Route path="/getting-started" element={<GettingStarted />} />
            <Route path="/referrals" element={<Referrals />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/your-rights" element={<YourRights />} />
            <Route path="/feedback-and-complaints" element={<FeedbackAndComplaints />} />
            <Route path="/quality-and-safeguards" element={<QualityAndSafeguards />} />
            <Route path="/emergency" element={<Emergency />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-use" element={<TermsOfUse />} />
            <Route path="/easy-read" element={<EasyRead />} />
            <Route path="/accessibility" element={<Accessibility />} />

            {redirects.map(([from, to]) => (
              <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}

            <Route path="*" element={<NotFound />} />
          </Route>

          {/* The signed-in area has its own, quieter frame. */}
          <Route element={<AccountArea />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/portal/*" element={<Portal />} />
            <Route path="/admin/*" element={<Admin />} />
          </Route>
        </Routes>
      </Suspense>
      <CookieConsent />
      <PageViewTracker />
    </>
  );
}

export default App;
