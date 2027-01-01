import { createClient } from '@supabase/supabase-js';

// The database on Evan's own server (see server/ and the README). Both values are public: the key
// only lets a browser ask, and the database's own rules decide what each person can see.
const supabaseUrl = 'https://eclipsecare.srv2284570.hstgr.cloud';
const supabaseAnonKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzk4ODMyMzgyLCJleHAiOjIxMTQxOTIzODJ9.1B5tojxjQkdXNF9pxDmzWmFS6B0RpjExTT17IRRaPG8';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  full_name: string;
  phone: string | null;
  ndis_number: string | null;
  date_of_birth: string | null;
  address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  is_admin: boolean;
  role: string;
  created_at: string;
  updated_at: string;
};

export type Document = {
  id: string;
  user_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  file_type: string;
  category: string;
  description: string | null;
  uploaded_at: string;
};

export type SupportRequest = {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  created_at: string;
  updated_at: string;
};

export type ServicePricing = {
  id: string;
  service_name: string;
  category: 'core' | 'capacity_building' | 'capital' | 'support_coordination';
  description: string;
  price_per_hour: number | null;
  price_fixed: number | null;
  ndis_item_number: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type AgreementAcceptance = {
  id: string;
  user_id: string;
  agreement_type: 'terms_of_service' | 'privacy_policy' | 'code_of_conduct' | 'service_agreement';
  version: string;
  accepted_at: string;
  ip_address: string | null;
};

export type AdminAuditLog = {
  id: string;
  admin_user_id: string;
  action: string;
  target_user_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
};

export type AdminDashboardStats = {
  total_participants: number;
  total_documents: number;
  open_requests: number;
  in_progress_requests: number;
  total_agreement_acceptances: number;
  participants_with_agreements: number;
};

export type Enquiry = {
  id: string;
  created_at: string;
  kind: 'enquiry' | 'referral' | 'feedback';
  status: 'new' | 'in_progress' | 'done';
  role: string | null;
  name: string;
  organisation: string | null;
  phone: string | null;
  email: string | null;
  preferred_contact: string | null;
  participant_name: string | null;
  consent_confirmed: boolean | null;
  area: string | null;
  supporter: string | null;
  services: string[];
  message: string | null;
  page: string | null;
};
