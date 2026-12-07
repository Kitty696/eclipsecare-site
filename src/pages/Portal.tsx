import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { FileCheck2, FileText, Home, MessageSquareText, Phone, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, type AgreementAcceptance, type Document, type SupportRequest } from '../lib/supabase';
import { ErrorNote, Loading } from '../components/account/ui';
import AreaNav, { type AreaSection } from '../components/account/AreaNav';
import { site } from '../config/site';
import PortalHome from './portal/PortalHome';
import PortalDocuments from './portal/PortalDocuments';
import PortalRequests from './portal/PortalRequests';
import PortalAgreements from './portal/PortalAgreements';
import PortalDetails from './portal/PortalDetails';

/** The sections of the portal, each with its own colour. */
const portalSections: AreaSection[] = [
  { to: '/portal', label: 'Home', tone: 'slate', icon: Home, end: true },
  { to: '/portal/documents', label: 'Documents', tone: 'teal', icon: FileText },
  { to: '/portal/requests', label: 'Requests', tone: 'coral', icon: MessageSquareText },
  { to: '/portal/agreements', label: 'Agreements', tone: 'plum', icon: FileCheck2 },
  { to: '/portal/details', label: 'My details', tone: 'blue', icon: UserRound },
];

export interface PortalData {
  documents: Document[];
  requests: SupportRequest[];
  agreements: AgreementAcceptance[];
  /** Fetch everything again after a change. */
  refresh: () => Promise<void>;
}

export default function Portal() {
  const { user, profile, loading, leaving, signOut } = useAuth();
  const location = useLocation();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [agreements, setAgreements] = useState<AgreementAcceptance[]>([]);
  const [ready, setReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const userId = user?.id;
  const refresh = useCallback(async () => {
    if (!userId) return;
    // Each list only ever holds this person's own rows (the database enforces it as well).
    const [docs, reqs, acks] = await Promise.all([
      supabase.from('documents').select('*').eq('user_id', userId).order('uploaded_at', { ascending: false }),
      supabase.from('support_requests').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('agreement_acceptances').select('*').eq('user_id', userId).order('accepted_at', { ascending: false }),
    ]);
    setLoadFailed(Boolean(docs.error || reqs.error || acks.error));
    setDocuments(docs.data ?? []);
    setRequests(reqs.data ?? []);
    setAgreements(acks.data ?? []);
    setReady(true);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (loading) return <Loading label="Opening your portal" />;
  if (!user) return <Navigate to="/login" replace state={leaving ? { signedOut: true } : { from: location.pathname }} />;

  if (!profile) {
    return (
      <div className="page-container max-w-2xl py-16">
        <ErrorNote>
          <p className="font-semibold">We could not open your details.</p>
          <p className="mt-1">
            Reload the page to try again. If it keeps happening, call us on{' '}
            <a href={site.phoneHref} className="link">
              {site.phone}
            </a>
            .
          </p>
        </ErrorNote>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
            Reload the page
          </button>
          <button type="button" className="btn-secondary" onClick={() => signOut()}>
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const data: PortalData = { documents, requests, agreements, refresh };

  return (
    <div className="page-container grid gap-x-12 gap-y-8 py-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:py-12">
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <AreaNav label="Portal sections" items={portalSections} />

        {profile.is_admin && (
          <Link to="/admin" className="mt-4 flex min-h-[3rem] items-center gap-3 rounded-lg bg-primary-900 px-4 py-2 font-semibold text-white hover:bg-primary-800">
            <ShieldCheck className="h-5 w-5 text-accent-400" aria-hidden="true" />
            Go to admin
          </Link>
        )}

        <div className="mt-6 hidden rounded-xl border border-gray-200 bg-white p-5 lg:block">
          <p className="font-bold text-gray-900">Need to talk to someone?</p>
          <a href={site.phoneHref} className="mt-2 flex items-center gap-2 text-lg font-bold text-primary-800 underline decoration-primary-300 decoration-2">
            <Phone className="h-4 w-4" aria-hidden="true" />
            {site.phone}
          </a>
          <p className="mt-3 text-sm text-gray-700">
            In an emergency call <strong className="font-semibold text-gray-900">000</strong> first.
          </p>
        </div>
      </aside>

      <div className="min-w-0">
        {loadFailed && (
          <ErrorNote className="mb-6">Some of your information did not load. Reload the page to try again.</ErrorNote>
        )}
        {!ready ? (
          <Loading label="Loading your information" />
        ) : (
          <Routes>
            <Route index element={<PortalHome profile={profile} data={data} />} />
            <Route path="documents" element={<PortalDocuments userId={user.id} data={data} />} />
            <Route path="requests" element={<PortalRequests userId={user.id} data={data} />} />
            <Route path="agreements" element={<PortalAgreements userId={user.id} data={data} />} />
            <Route path="details" element={<PortalDetails />} />
            <Route path="*" element={<Navigate to="/portal" replace />} />
          </Routes>
        )}
      </div>
    </div>
  );
}
