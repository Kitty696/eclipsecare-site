import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowLeft, BarChart3, FileCheck2, FileText, Inbox, LayoutDashboard, MessageSquareText, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, type AgreementAcceptance, type Document, type Enquiry, type Profile, type SupportRequest } from '../lib/supabase';
import { ErrorNote, Loading } from '../components/account/ui';
import AreaNav, { type AreaSection } from '../components/account/AreaNav';
import AdminOverview from './admin/AdminOverview';
import AdminEnquiries from './admin/AdminEnquiries';
import AdminRequests from './admin/AdminRequests';
import AdminParticipants from './admin/AdminParticipants';
import AdminDocuments from './admin/AdminDocuments';
import AdminAgreements from './admin/AdminAgreements';
import AdminAnalytics from './admin/AdminAnalytics';

export interface AdminData {
  /** Everyone with a portal account who is not an admin. */
  participants: Profile[];
  /** Looks a person up by their id, to put a name beside a document or request. */
  person: (id: string) => Profile | undefined;
  documents: Document[];
  requests: SupportRequest[];
  agreements: AgreementAcceptance[];
  enquiries: Enquiry[];
  refresh: () => Promise<void>;
}

/** The staff side of the portal. Only people marked as an admin in the database can open it. */
export default function Admin() {
  const { user, profile, loading, leaving } = useAuth();
  const location = useLocation();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [agreements, setAgreements] = useState<AgreementAcceptance[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);

  const isAdmin = Boolean(profile?.is_admin);
  const refresh = useCallback(async () => {
    if (!isAdmin) return;
    const [people, docs, reqs, acks, enqs] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('documents').select('*').order('uploaded_at', { ascending: false }),
      supabase.from('support_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('agreement_acceptances').select('*').order('accepted_at', { ascending: false }),
      supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
    ]);
    setProfiles(people.data ?? []);
    setDocuments(docs.data ?? []);
    setRequests(reqs.data ?? []);
    setAgreements(acks.data ?? []);
    setEnquiries(enqs.data ?? []);
    setFailed(
      [
        people.error && 'participants',
        docs.error && 'documents',
        reqs.error && 'requests',
        acks.error && 'agreements',
        enqs.error && 'website enquiries',
      ].filter(Boolean) as string[]
    );
    setReady(true);
  }, [isAdmin]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={leaving ? { signedOut: true } : { from: location.pathname }} />;
  if (!isAdmin) return <Navigate to="/portal" replace />;

  const byId = new Map(profiles.map((item) => [item.id, item]));
  const data: AdminData = {
    participants: profiles.filter((item) => !item.is_admin),
    person: (id) => byId.get(id),
    documents,
    requests,
    agreements,
    enquiries,
    refresh,
  };

  const sections: AreaSection[] = [
    { to: '/admin', label: 'Overview', tone: 'slate', icon: LayoutDashboard, end: true },
    { to: '/admin/enquiries', label: 'Website enquiries', tone: 'amber', icon: Inbox, count: enquiries.filter((item) => item.status === 'new').length },
    { to: '/admin/requests', label: 'Requests', tone: 'coral', icon: MessageSquareText, count: requests.filter((item) => item.status === 'open').length },
    { to: '/admin/participants', label: 'Participants', tone: 'blue', icon: Users },
    { to: '/admin/documents', label: 'Documents', tone: 'teal', icon: FileText },
    { to: '/admin/agreements', label: 'Agreements', tone: 'plum', icon: FileCheck2 },
    { to: '/admin/analytics', label: 'Website visits', tone: 'green', icon: BarChart3 },
  ];

  return (
    <div className="page-container grid gap-x-12 gap-y-8 py-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-12">
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <AreaNav label="Admin sections" items={sections} />
        <Link to="/portal" className="mt-4 flex min-h-[3rem] items-center gap-2 rounded-lg px-3 font-semibold text-gray-700 hover:bg-white hover:text-gray-900">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          My own portal
        </Link>
      </aside>

      <div className="min-w-0">
        {failed.length > 0 && (
          <ErrorNote className="mb-6">
            <p className="font-semibold">Some information did not load: {failed.join(', ')}.</p>
            <p className="mt-1">
              If “website enquiries” is in that list, the enquiries table has probably not been added to the database yet. Otherwise reload the
              page to try again.
            </p>
          </ErrorNote>
        )}
        {!ready ? (
          <Loading />
        ) : (
          <Routes>
            <Route index element={<AdminOverview data={data} />} />
            <Route path="enquiries" element={<AdminEnquiries data={data} />} />
            <Route path="requests" element={<AdminRequests data={data} />} />
            <Route path="participants" element={<AdminParticipants data={data} />} />
            <Route path="documents" element={<AdminDocuments data={data} />} />
            <Route path="agreements" element={<AdminAgreements data={data} />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        )}
      </div>
    </div>
  );
}
