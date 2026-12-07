import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Upload, Settings, LogOut, Home, Bell, CheckCircle, AlertCircle, Trash2, Plus, X, DollarSign, FileCheck, Shield } from 'lucide-react';
import { supabase, Document, SupportRequest, AgreementAcceptance } from '../lib/supabase';
import LogoMark from '../components/LogoMark';
import { site } from '../config/site';

function Portal() {
  const { user, profile, signOut, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [supportRequests, setSupportRequests] = useState<SupportRequest[]>([]);
  const [agreements, setAgreements] = useState<AgreementAcceptance[]>([]);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadData();
  }, [user, navigate]);

  const loadData = async () => {
    await Promise.all([loadDocuments(), loadSupportRequests(), loadAgreements()]);
  };

  const loadDocuments = async () => {
    const { data } = await supabase
      .from('documents')
      .select('*')
      .order('uploaded_at', { ascending: false });
    setDocuments(data || []);
  };

  const loadSupportRequests = async () => {
    const { data } = await supabase
      .from('support_requests')
      .select('*')
      .order('created_at', { ascending: false });
    setSupportRequests(data || []);
  };

  const loadAgreements = async () => {
    const { data } = await supabase
      .from('agreement_acceptances')
      .select('*')
      .order('accepted_at', { ascending: false });
    setAgreements(data || []);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md border-b-2 border-primary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link to="/" className="flex items-center space-x-3">
              <LogoMark className="h-12 w-12" decorative={false} />
              <div>
                <h1 className="text-xl font-bold text-primary-900">Eclipsecare Portal</h1>
                <p className="text-sm text-gray-600">Welcome, {profile.full_name}</p>
              </div>
            </Link>
            <button
              onClick={handleSignOut}
              className="flex items-center text-gray-700 hover:text-error-600 font-medium transition-colors"
            >
              <LogOut className="h-5 w-5 mr-2" />
              Sign Out
            </button>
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
                <Home className="h-5 w-5 mr-3" />
                Dashboard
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
                onClick={() => setActiveTab('support')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'support'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Bell className="h-5 w-5 mr-3" />
                Support Requests
              </button>
              <button
                onClick={() => setActiveTab('pricing')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'pricing'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <DollarSign className="h-5 w-5 mr-3" />
                Service Pricing
              </button>
              <button
                onClick={() => setActiveTab('agreements')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'agreements'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FileCheck className="h-5 w-5 mr-3" />
                Agreements
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'profile'
                    ? 'bg-primary-50 text-primary-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Settings className="h-5 w-5 mr-3" />
                Profile Settings
              </button>
            </nav>

            {profile?.is_admin && (
              <Link
                to="/admin"
                className="mt-4 block bg-primary-800 hover:bg-primary-800 rounded-lg p-4 text-center transition-all shadow-md hover:shadow-lg"
              >
                <div className="flex items-center justify-center text-white font-bold">
                  <Shield className="h-5 w-5 mr-2" />
                  Admin Portal
                </div>
              </Link>
            )}

            <div className="mt-4 bg-primary-50 rounded-lg p-4 border border-primary-200">
              <h3 className="font-semibold text-primary-900 mb-2">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => setUploadModalOpen(true)}
                  className="w-full text-left text-sm text-primary-700 hover:text-primary-900 flex items-center"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Document
                </button>
                <button
                  onClick={() => setSupportModalOpen(true)}
                  className="w-full text-left text-sm text-primary-700 hover:text-primary-900 flex items-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  New Support Request
                </button>
              </div>
            </div>
          </aside>

          <main className="flex-1">
            {activeTab === 'dashboard' && <DashboardTab profile={profile} documents={documents} supportRequests={supportRequests} />}
            {activeTab === 'documents' && <DocumentsTab documents={documents} onRefresh={loadDocuments} onUpload={() => setUploadModalOpen(true)} />}
            {activeTab === 'support' && <SupportTab requests={supportRequests} onRefresh={loadSupportRequests} onNew={() => setSupportModalOpen(true)} />}
            {activeTab === 'pricing' && <PricingTab />}
            {activeTab === 'agreements' && <AgreementsTab agreements={agreements} onRefresh={loadAgreements} />}
            {activeTab === 'profile' && <ProfileTab profile={profile} onUpdate={updateProfile} />}
          </main>
        </div>
      </div>

      {uploadModalOpen && <UploadModal onClose={() => setUploadModalOpen(false)} onSuccess={loadDocuments} />}
      {supportModalOpen && <SupportRequestModal onClose={() => setSupportModalOpen(false)} onSuccess={loadSupportRequests} />}
    </div>
  );
}

function DashboardTab({ profile, documents, supportRequests }: any) {
  const openRequests = supportRequests.filter((r: SupportRequest) => r.status !== 'resolved');

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome back, {profile.full_name}!</h2>
        <p className="text-gray-600">Here's an overview of your account activity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Documents</h3>
            <FileText className="h-6 w-6 text-primary-700" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{documents.length}</p>
          <p className="text-sm text-gray-600 mt-1">Total uploaded</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Support Requests</h3>
            <Bell className="h-6 w-6 text-success-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{openRequests.length}</p>
          <p className="text-sm text-gray-600 mt-1">Active requests</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Account Status</h3>
            <CheckCircle className="h-6 w-6 text-success-600" />
          </div>
          <p className="text-lg font-bold text-success-600">Active</p>
          <p className="text-sm text-gray-600 mt-1">Since {new Date(profile.created_at).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Documents</h3>
        {documents.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No documents uploaded yet</p>
        ) : (
          <div className="space-y-3">
            {documents.slice(0, 5).map((doc: Document) => (
              <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <FileText className="h-5 w-5 text-primary-700 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">{doc.file_name}</p>
                    <p className="text-sm text-gray-600">{new Date(doc.uploaded_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-primary-100 text-primary-800 text-xs font-semibold rounded-full">
                  {doc.category}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DocumentsTab({ documents, onRefresh, onUpload }: any) {
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    await supabase.from('documents').delete().eq('id', id);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">My Documents</h2>
          <button
            onClick={onUpload}
            className="bg-primary-700 hover:bg-primary-800 text-white px-4 py-2 rounded-lg flex items-center font-medium transition-colors"
          >
            <Upload className="h-5 w-5 mr-2" />
            Upload Document
          </button>
        </div>

        {documents.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No documents uploaded yet</p>
            <button
              onClick={onUpload}
              className="text-primary-700 hover:text-primary-700 font-medium"
            >
              Upload your first document
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc: Document) => (
              <div key={doc.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center flex-1">
                  <FileText className="h-6 w-6 text-primary-700 mr-4" />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{doc.file_name}</p>
                    <p className="text-sm text-gray-600">{doc.description || 'No description'}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-xs text-gray-500">
                        {(doc.file_size / 1024 / 1024).toFixed(2)} MB
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(doc.uploaded_at).toLocaleDateString()}
                      </span>
                      <span className="px-2 py-0.5 bg-primary-100 text-primary-800 text-xs font-semibold rounded">
                        {doc.category}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="p-2 text-error-600 hover:bg-error-50 rounded-lg transition-colors"
                    title="Delete document"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SupportTab({ requests, onNew }: any) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-accent-100 text-accent-800';
      case 'in_progress': return 'bg-primary-100 text-primary-800';
      case 'resolved': return 'bg-success-100 text-success-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-error-600';
      case 'medium': return 'text-accent-700';
      case 'low': return 'text-success-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Support Requests</h2>
          <button
            onClick={onNew}
            className="bg-primary-700 hover:bg-primary-800 text-white px-4 py-2 rounded-lg flex items-center font-medium transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Request
          </button>
        </div>

        {requests.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No support requests yet</p>
            <button
              onClick={onNew}
              className="text-primary-700 hover:text-primary-700 font-medium"
            >
              Create your first request
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request: SupportRequest) => (
              <div key={request.id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">{request.subject}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(request.status)}`}>
                    {request.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-3">{request.message}</p>
                <div className="flex items-center gap-4 text-sm">
                  <span className={`font-semibold ${getPriorityColor(request.priority)}`}>
                    {request.priority.toUpperCase()} Priority
                  </span>
                  <span className="text-gray-500">
                    Created {new Date(request.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ProfileTab({ profile, onUpdate }: any) {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    phone: profile.phone || '',
    ndis_number: profile.ndis_number || '',
    date_of_birth: profile.date_of_birth || '',
    address: profile.address || '',
    emergency_contact_name: profile.emergency_contact_name || '',
    emergency_contact_phone: profile.emergency_contact_phone || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onUpdate(formData);
    setSaving(false);
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Profile Settings</h2>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="text-primary-700 hover:text-primary-700 font-medium"
            >
              Edit Profile
            </button>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
            <p className="text-gray-900">{profile.full_name}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
            {editing ? (
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
              />
            ) : (
              <p className="text-gray-900">{profile.phone || 'Not provided'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">NDIS Number</label>
            {editing ? (
              <input
                type="text"
                value={formData.ndis_number}
                onChange={(e) => setFormData({ ...formData, ndis_number: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
              />
            ) : (
              <p className="text-gray-900">{profile.ndis_number || 'Not provided'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Birth</label>
            {editing ? (
              <input
                type="date"
                value={formData.date_of_birth}
                onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
              />
            ) : (
              <p className="text-gray-900">{profile.date_of_birth || 'Not provided'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
            {editing ? (
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
              />
            ) : (
              <p className="text-gray-900">{profile.address || 'Not provided'}</p>
            )}
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-gray-900 mb-4">Emergency Contact</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Name</label>
                {editing ? (
                  <input
                    type="text"
                    value={formData.emergency_contact_name}
                    onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
                  />
                ) : (
                  <p className="text-gray-900">{profile.emergency_contact_name || 'Not provided'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Phone</label>
                {editing ? (
                  <input
                    type="tel"
                    value={formData.emergency_contact_phone}
                    onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
                  />
                ) : (
                  <p className="text-gray-900">{profile.emergency_contact_phone || 'Not provided'}</p>
                )}
              </div>
            </div>
          </div>

          {editing && (
            <div className="flex gap-4 pt-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-primary-700 hover:bg-primary-800 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-900 px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function UploadModal({ onClose, onSuccess }: any) {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState('general');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async () => {
    if (!file || !user) return;

    setUploading(true);
    setError('');

    try {
      const filePath = `${user.id}/${Date.now()}-${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase.from('documents').insert({
        user_id: user.id,
        file_name: file.name,
        file_path: filePath,
        file_size: file.size,
        file_type: file.type,
        category,
        description: description || null,
      });

      if (dbError) throw dbError;

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Upload Document</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        {error && (
          <div className="mb-4 bg-error-50 border border-error-200 rounded-lg p-3 text-sm text-error-800">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Select File</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
            >
              <option value="general">General</option>
              <option value="ndis_plan">NDIS Plan</option>
              <option value="medical">Medical</option>
              <option value="invoice">Invoice</option>
              <option value="report">Report</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
              placeholder="Add a description for this document..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="flex-1 bg-primary-700 hover:bg-primary-800 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SupportRequestModal({ onClose, onSuccess }: any) {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('medium');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!subject || !message || !user) return;

    setSubmitting(true);

    const { error } = await supabase.from('support_requests').insert({
      user_id: user.id,
      subject,
      message,
      priority,
    });

    setSubmitting(false);

    if (!error) {
      onSuccess();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">New Support Request</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
              placeholder="Brief description of your request"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600"
              placeholder="Provide details about your support request..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleSubmit}
              disabled={!subject || !message || submitting}
              className="flex-1 bg-primary-700 hover:bg-primary-800 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PricingTab() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">What your supports cost</h2>
      <div className="space-y-4 text-gray-700 max-w-measure">
        <p>
          Our prices follow the current NDIS Pricing Arrangements and Price Limits, which the NDIA updates from time to time.
        </p>
        <p>
          The price of each of your supports is written in your service agreement.
        </p>
        <p>
          If you have a question about an invoice or a price, call us on{' '}
          <a href={site.phoneHref} className="link">
            {site.phone}
          </a>{' '}
          or email{' '}
          <a href={site.emailHref} className="link">
            {site.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}

/** Where each agreement type can be read on the public site. */
const agreementLinks: Record<string, string> = {
  service_agreement: '/getting-started',
  terms_of_service: '/terms-of-use',
  privacy_policy: '/privacy-policy',
  code_of_conduct: '/quality-and-safeguards#code-of-conduct',
};

function AgreementsTab({ agreements, onRefresh }: { agreements: AgreementAcceptance[]; onRefresh: () => void }) {
  const [acceptingType, setAcceptingType] = useState<string | null>(null);
  const { user } = useAuth();

  const agreementTypes = [
    { type: 'service_agreement', name: 'Service Agreement', description: 'Terms of service delivery and participant responsibilities' },
    { type: 'terms_of_service', name: 'Terms of Service', description: 'General terms and conditions for using our services' },
    { type: 'privacy_policy', name: 'Privacy Policy', description: 'How we collect, use, and protect your personal information' },
    { type: 'code_of_conduct', name: 'Code of Conduct', description: 'Expected behaviour and professional standards' },
  ];

  const hasAccepted = (type: string) => {
    return agreements.some(a => a.agreement_type === type);
  };

  const handleAccept = async (type: string) => {
    if (!user) return;

    setAcceptingType(type);

    const { error } = await supabase.from('agreement_acceptances').insert({
      user_id: user.id,
      agreement_type: type,
      version: '1.0',
    });

    setAcceptingType(null);

    if (!error) {
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Service Agreements & Policies</h2>
        <p className="text-gray-600 mb-6">Review and accept required agreements to access our services.</p>

        <div className="space-y-4">
          {agreementTypes.map((agreement) => {
            const accepted = hasAccepted(agreement.type);
            return (
              <div key={agreement.type} className={`border-2 rounded-lg p-5 ${accepted ? 'border-success-200 bg-success-50' : 'border-gray-200 bg-white'}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-gray-900">{agreement.name}</h3>
                      {accepted && (
                        <span className="flex items-center text-sm font-semibold text-success-600">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Accepted
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{agreement.description}</p>
                    <Link
                      to={agreementLinks[agreement.type] ?? '/'}
                      className="text-sm text-primary-700 hover:text-primary-800 font-medium"
                    >
                      View full document
                    </Link>
                  </div>
                  {!accepted && (
                    <button
                      onClick={() => handleAccept(agreement.type)}
                      disabled={acceptingType === agreement.type}
                      className="ml-4 bg-primary-700 hover:bg-primary-800 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                      {acceptingType === agreement.type ? 'Accepting...' : 'Accept'}
                    </button>
                  )}
                </div>
                {accepted && (
                  <div className="mt-3 pt-3 border-t border-success-200">
                    <p className="text-xs text-gray-600">
                      Accepted on {new Date(agreements.find(a => a.agreement_type === agreement.type)?.accepted_at || '').toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-accent-50 border-l-4 border-accent-600 p-6 rounded-lg">
        <h3 className="font-bold text-accent-900 mb-2 flex items-center">
          <AlertCircle className="h-5 w-5 mr-2" />
          Important Notice
        </h3>
        <p className="text-sm text-accent-800">
          By accepting these agreements, you acknowledge that you have read, understood, and agree to be bound by the terms outlined in each document.
          You can review these documents at any time by clicking the "View Full Document" links above.
        </p>
      </div>
    </div>
  );
}

export default Portal;
