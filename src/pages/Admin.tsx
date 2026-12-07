import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Users, FileText, Bell, Shield, Activity, Clock, LogOut, UserCheck, FileCheck as FileCheckIcon, BarChart } from 'lucide-react';
import { supabase, Profile, Document, SupportRequest, AgreementAcceptance, AdminDashboardStats, Enquiry } from '../lib/supabase';

function Admin() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [participants, setParticipants] = useState<Profile[]>([]);
  const [allDocuments, setAllDocuments] = useState<Document[]>([]);
  const [allRequests, setAllRequests] = useState<SupportRequest[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [allAgreements, setAllAgreements] = useState<Array<AgreementAcceptance & { profile?: Profile }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !profile?.is_admin) {
      navigate('/portal');
      return;
    }
    loadAdminData();
  }, [user, profile, navigate]);

  const loadAdminData = async () => {
    setLoading(true);
    await Promise.all([
      loadStats(),
      loadParticipants(),
      loadAllDocuments(),
      loadAllRequests(),
      loadAllAgreements(),
      loadEnquiries()
    ]);
    setLoading(false);
  };

  const loadStats = async () => {
    const { data } = await supabase
      .from('admin_dashboard_stats')
      .select('*')
      .single();
    setStats(data);
  };

  const loadParticipants = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_admin', false)
      .order('created_at', { ascending: false });
    setParticipants(data || []);
  };

  const loadAllDocuments = async () => {
    const { data } = await supabase
      .from('documents')
      .select('*')
      .order('uploaded_at', { ascending: false });
    setAllDocuments(data || []);
  };

  const loadAllRequests = async () => {
    const { data } = await supabase
      .from('support_requests')
      .select('*')
      .order('created_at', { ascending: false });
    setAllRequests(data || []);
  };

  const loadAllAgreements = async () => {
    const { data } = await supabase
      .from('agreement_acceptances')
      .select(`
        *,
        profile:profiles(id, full_name, phone, ndis_number)
      `)
      .order('accepted_at', { ascending: false });

    setAllAgreements((data || []) as any);
  };

  const loadEnquiries = async () => {
    const { data } = await supabase
      .from('enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    setEnquiries(data || []);
  };

  const updateEnquiryStatus = async (enquiryId: string, newStatus: Enquiry['status']) => {
    await supabase.from('enquiries').update({ status: newStatus }).eq('id', enquiryId);
    await loadEnquiries();
  };

  const updateRequestStatus = async (requestId: string, newStatus: string) => {
    await supabase
      .from('support_requests')
      .update({ status: newStatus })
      .eq('id', requestId);

    await loadAllRequests();
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-primary-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link to="/" className="flex items-center space-x-3">
              <Shield className="h-10 w-10 text-accent-400" />
              <div>
                <h1 className="text-xl font-bold text-white">Admin Portal</h1>
                <p className="text-sm text-primary-200">Eclipsecare Management System</p>
              </div>
            </Link>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-white font-semibold">{profile.full_name}</p>
                <p className="text-xs text-primary-200">Administrator</p>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center text-white hover:text-accent-400 font-medium transition-colors"
              >
                <LogOut className="h-5 w-5 mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64">
            <nav className="bg-white rounded-lg shadow-md p-4 space-y-2">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Activity className="h-5 w-5 mr-3" />
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('participants')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'participants'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Users className="h-5 w-5 mr-3" />
                Participants
              </button>
              <button
                onClick={() => setActiveTab('agreements')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'agreements'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FileCheckIcon className="h-5 w-5 mr-3" />
                Agreements
              </button>
              <button
                onClick={() => setActiveTab('documents')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'documents'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FileText className="h-5 w-5 mr-3" />
                Documents
              </button>
              <button
                onClick={() => setActiveTab('enquiries')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'enquiries'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Bell className="h-5 w-5 mr-3" />
                Website enquiries
                {enquiries.some((e) => e.status === 'new') && (
                  <span className="ml-auto rounded-full bg-accent-400 px-2 py-0.5 text-xs font-bold text-gray-900">
                    {enquiries.filter((e) => e.status === 'new').length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'requests'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Bell className="h-5 w-5 mr-3" />
                Support Requests
              </button>
              <Link
                to="/analytics"
                className="w-full flex items-center px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <BarChart className="h-5 w-5 mr-3" />
                Analytics
              </Link>
            </nav>

            <Link
              to="/portal"
              className="mt-4 block bg-gray-100 hover:bg-gray-200 rounded-lg p-4 text-center text-gray-700 font-medium transition-colors"
            >
              ← Back to Portal
            </Link>
          </aside>

          <main className="flex-1">
            {activeTab === 'dashboard' && <AdminDashboard stats={stats} />}
            {activeTab === 'participants' && <ParticipantsTab participants={participants} />}
            {activeTab === 'agreements' && <AdminAgreementsTab agreements={allAgreements} />}
            {activeTab === 'documents' && <AdminDocumentsTab documents={allDocuments} />}
            {activeTab === 'enquiries' && <EnquiriesTab enquiries={enquiries} onUpdateStatus={updateEnquiryStatus} />}
            {activeTab === 'requests' && <AdminRequestsTab requests={allRequests} onUpdateStatus={updateRequestStatus} />}
          </main>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ stats }: { stats: AdminDashboardStats | null }) {
  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Participants</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total_participants}</p>
            </div>
            <Users className="h-12 w-12 text-primary-700" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Documents</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total_documents}</p>
            </div>
            <FileText className="h-12 w-12 text-success-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Requests</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.open_requests}</p>
            </div>
            <Bell className="h-12 w-12 text-accent-700" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.in_progress_requests}</p>
            </div>
            <Clock className="h-12 w-12 text-accent-700" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Agreements</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total_agreement_acceptances}</p>
            </div>
            <FileCheckIcon className="h-12 w-12 text-primary-700" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">With Agreements</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.participants_with_agreements}</p>
            </div>
            <UserCheck className="h-12 w-12 text-success-600" />
          </div>
        </div>
      </div>

      <div className="bg-primary-50 border-l-4 border-primary-700 p-6 rounded-lg">
        <h3 className="font-bold text-primary-900 mb-2 flex items-center">
          <Shield className="h-5 w-5 mr-2" />
          Admin Access Notice
        </h3>
        <p className="text-sm text-primary-800">
          You have administrative access to view all participant data. All actions are logged for compliance and security purposes.
          Please ensure participant privacy and data protection standards are maintained at all times.
        </p>
      </div>
    </div>
  );
}

function ParticipantsTab({ participants }: { participants: Profile[] }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">All Participants</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NDIS Number</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {participants.map((participant) => (
              <tr key={participant.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{participant.full_name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{participant.ndis_number || 'N/A'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{participant.phone || 'N/A'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(participant.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminAgreementsTab({ agreements }: { agreements: Array<AgreementAcceptance & { profile?: Profile }> }) {
  const groupedByType = agreements.reduce((acc, agreement) => {
    if (!acc[agreement.agreement_type]) acc[agreement.agreement_type] = [];
    acc[agreement.agreement_type].push(agreement);
    return acc;
  }, {} as Record<string, typeof agreements>);

  const agreementNames = {
    service_agreement: 'Service Agreement',
    terms_of_service: 'Terms of Service',
    privacy_policy: 'Privacy Policy',
    code_of_conduct: 'Code of Conduct',
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">All Agreement Acceptances</h2>

        <div className="mb-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(groupedByType).map(([type, items]) => (
            <div key={type} className="bg-primary-50 rounded-lg p-4 text-center">
              <p className="text-sm font-medium text-gray-600">{agreementNames[type as keyof typeof agreementNames]}</p>
              <p className="text-2xl font-bold text-primary-900 mt-1">{items.length}</p>
            </div>
          ))}
        </div>
      </div>

      {Object.entries(groupedByType).map(([type, items]) => (
        <div key={type} className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            {agreementNames[type as keyof typeof agreementNames]}
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participant</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NDIS Number</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Version</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Accepted At</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {items.map((agreement) => (
                  <tr key={agreement.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {(agreement.profile as any)?.full_name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {(agreement.profile as any)?.ndis_number || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-success-100 text-success-800">
                        v{agreement.version}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(agreement.accepted_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

function AdminDocumentsTab({ documents }: { documents: Document[] }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">All Documents</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">File Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Uploaded</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {documents.map((doc) => (
              <tr key={doc.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{doc.file_name}</div>
                  {doc.description && (
                    <div className="text-sm text-gray-500">{doc.description}</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-primary-100 text-primary-800">
                    {doc.category}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {(doc.file_size / 1024).toFixed(2)} KB
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(doc.uploaded_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminRequestsTab({ requests, onUpdateStatus }: { requests: SupportRequest[]; onUpdateStatus: (id: string, status: string) => void }) {
  const statusColors = {
    open: 'bg-error-100 text-error-800',
    in_progress: 'bg-accent-100 text-accent-800',
    resolved: 'bg-success-100 text-success-800',
  };

  const priorityColors = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-primary-100 text-primary-800',
    high: 'bg-error-100 text-error-800',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">All Support Requests</h2>

      <div className="space-y-4">
        {requests.map((request) => (
          <div key={request.id} className="border border-gray-200 rounded-lg p-5 hover:bg-gray-50 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">{request.subject}</h3>
                <p className="text-sm text-gray-600">{request.message}</p>
              </div>
              <div className="ml-4 flex flex-col gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[request.status]}`}>
                  {request.status.replace('_', ' ').toUpperCase()}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${priorityColors[request.priority]}`}>
                  {request.priority.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                Created: {new Date(request.created_at).toLocaleString()}
              </p>
              <div className="flex gap-2">
                {request.status !== 'in_progress' && (
                  <button
                    onClick={() => onUpdateStatus(request.id, 'in_progress')}
                    className="px-3 py-1 text-xs bg-accent-700 hover:bg-accent-800 text-white rounded font-medium transition-colors"
                  >
                    Mark In Progress
                  </button>
                )}
                {request.status !== 'resolved' && (
                  <button
                    onClick={() => onUpdateStatus(request.id, 'resolved')}
                    className="px-3 py-1 text-xs bg-success-600 hover:bg-success-700 text-white rounded font-medium transition-colors"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EnquiriesTab({ enquiries, onUpdateStatus }: { enquiries: Enquiry[]; onUpdateStatus: (id: string, status: Enquiry['status']) => void }) {
  const statusLabel: Record<Enquiry['status'], string> = { new: 'New', in_progress: 'In progress', done: 'Done' };
  const statusColors: Record<Enquiry['status'], string> = {
    new: 'bg-accent-100 text-accent-800',
    in_progress: 'bg-primary-100 text-primary-800',
    done: 'bg-success-100 text-success-800',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Website enquiries</h2>
      <p className="text-gray-600 mb-6">Messages, referrals and feedback sent through the forms on the public website, newest first.</p>

      {enquiries.length === 0 && <p className="text-gray-600">No enquiries yet. New messages from the website will appear here.</p>}

      <div className="space-y-4">
        {enquiries.map((enquiry) => (
          <div key={enquiry.id} className="border border-gray-200 rounded-lg p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-gray-900">
                  {enquiry.name}
                  {enquiry.organisation ? `, ${enquiry.organisation}` : ''}
                </h3>
                <p className="text-sm text-gray-600">
                  {enquiry.kind === 'referral' ? 'Referral' : enquiry.kind === 'feedback' ? 'Feedback' : 'Enquiry'}
                  {enquiry.role ? ` | ${enquiry.role}` : ''} | {new Date(enquiry.created_at).toLocaleString('en-AU')}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[enquiry.status]}`}>{statusLabel[enquiry.status]}</span>
            </div>

            <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
              {enquiry.phone && (
                <div>
                  <dt className="inline font-semibold text-gray-700">Phone: </dt>
                  <dd className="inline">
                    <a href={`tel:${enquiry.phone.replace(/\s/g, '')}`} className="link">
                      {enquiry.phone}
                    </a>
                  </dd>
                </div>
              )}
              {enquiry.email && (
                <div>
                  <dt className="inline font-semibold text-gray-700">Email: </dt>
                  <dd className="inline">
                    <a href={`mailto:${enquiry.email}`} className="link break-all">
                      {enquiry.email}
                    </a>
                  </dd>
                </div>
              )}
              {enquiry.preferred_contact && (
                <div>
                  <dt className="inline font-semibold text-gray-700">Reply by: </dt>
                  <dd className="inline">{enquiry.preferred_contact}</dd>
                </div>
              )}
              {enquiry.participant_name && (
                <div>
                  <dt className="inline font-semibold text-gray-700">Participant: </dt>
                  <dd className="inline">{enquiry.participant_name}</dd>
                </div>
              )}
              {enquiry.supporter && (
                <div className="sm:col-span-2">
                  <dt className="inline font-semibold text-gray-700">Also include: </dt>
                  <dd className="inline">{enquiry.supporter}</dd>
                </div>
              )}
              {enquiry.area && (
                <div>
                  <dt className="inline font-semibold text-gray-700">Area: </dt>
                  <dd className="inline">{enquiry.area}</dd>
                </div>
              )}
              {enquiry.services.length > 0 && (
                <div className="sm:col-span-2">
                  <dt className="inline font-semibold text-gray-700">Interested in: </dt>
                  <dd className="inline">{enquiry.services.join(', ')}</dd>
                </div>
              )}
            </dl>

            {enquiry.message && <p className="mt-4 whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-gray-800">{enquiry.message}</p>}

            <div className="mt-4 flex flex-wrap gap-2">
              {enquiry.status !== 'in_progress' && (
                <button onClick={() => onUpdateStatus(enquiry.id, 'in_progress')} className="px-3 py-1.5 text-sm bg-primary-700 hover:bg-primary-800 text-white rounded font-medium transition-colors">
                  Mark in progress
                </button>
              )}
              {enquiry.status !== 'done' && (
                <button onClick={() => onUpdateStatus(enquiry.id, 'done')} className="px-3 py-1.5 text-sm bg-success-600 hover:bg-success-700 text-white rounded font-medium transition-colors">
                  Mark done
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Admin;
