/*
  # Remove Unused Indexes and Fix Multiple Permissive Policies

  ## Changes Made:
  
  ### 1. Drop All Unused Indexes
  - Drop 32 unused indexes that are not being utilized by queries
  - These indexes consume storage and slow down writes without providing query benefits
  - Includes indexes on: profiles, participants, service_agreements, articles, 
    compliance_records, chatbot_conversations, admin_audit_log, documents, 
    support_requests, analytics tables, agreement_acceptances, service_pricing
  
  ### 2. Consolidate Multiple Permissive Policies
  - Replace multiple permissive SELECT policies with single policies using OR logic
  - Affects tables: agreement_acceptances, analytics_events, analytics_page_views, 
    analytics_sessions, cookie_consents, documents, participants, profiles, 
    service_pricing, support_requests
  - Admin checks now included directly in user policies for efficiency
  
  ### 3. Security Improvements
  - All policies remain restrictive and secure
  - Authentication and ownership checks maintained
  - Policies optimized for better performance
  
  ## Security Notes:
  - SECURITY DEFINER view (admin_dashboard_stats) kept intentionally - required for admin features
  - Leaked password protection must be enabled via Supabase Dashboard (Auth > Policies)
*/

-- =====================================================
-- 1. DROP ALL UNUSED INDEXES
-- =====================================================

-- Profiles table indexes
DROP INDEX IF EXISTS public.idx_profiles_is_admin;
DROP INDEX IF EXISTS public.idx_profiles_role;

-- Participants table indexes
DROP INDEX IF EXISTS public.idx_participants_email;
DROP INDEX IF EXISTS public.idx_participants_ndis_number;
DROP INDEX IF EXISTS public.idx_participants_coordinator;

-- Service agreements table indexes
DROP INDEX IF EXISTS public.idx_service_agreements_participant;
DROP INDEX IF EXISTS public.idx_service_agreements_status;

-- Articles table indexes
DROP INDEX IF EXISTS public.idx_articles_slug;
DROP INDEX IF EXISTS public.idx_articles_category;
DROP INDEX IF EXISTS public.idx_articles_published;

-- Compliance records table indexes
DROP INDEX IF EXISTS public.idx_compliance_participant;
DROP INDEX IF EXISTS public.idx_compliance_status;

-- Chatbot conversations table indexes
DROP INDEX IF EXISTS public.idx_chatbot_session;
DROP INDEX IF EXISTS public.idx_chatbot_conversations_participant_id;

-- Admin audit log table indexes
DROP INDEX IF EXISTS public.idx_admin_audit_log_admin_user;
DROP INDEX IF EXISTS public.idx_admin_audit_log_target_user;
DROP INDEX IF EXISTS public.idx_admin_audit_log_created_at;

-- Documents table indexes
DROP INDEX IF EXISTS public.idx_documents_category;

-- Support requests table indexes
DROP INDEX IF EXISTS public.idx_support_requests_status;

-- Analytics page views table indexes
DROP INDEX IF EXISTS public.idx_page_views_user_id;
DROP INDEX IF EXISTS public.idx_page_views_session_id;
DROP INDEX IF EXISTS public.idx_page_views_created_at;
DROP INDEX IF EXISTS public.idx_page_views_page_path;

-- Analytics events table indexes
DROP INDEX IF EXISTS public.idx_events_user_id;
DROP INDEX IF EXISTS public.idx_events_session_id;
DROP INDEX IF EXISTS public.idx_events_created_at;
DROP INDEX IF EXISTS public.idx_events_type;

-- Analytics sessions table indexes
DROP INDEX IF EXISTS public.idx_sessions_user_id;
DROP INDEX IF EXISTS public.idx_sessions_first_seen;

-- Cookie consents table indexes
DROP INDEX IF EXISTS public.idx_cookie_consents_user_id;
DROP INDEX IF EXISTS public.idx_cookie_consents_session_id;

-- Agreement acceptances table indexes
DROP INDEX IF EXISTS public.idx_agreement_acceptances_type;

-- Service pricing table indexes
DROP INDEX IF EXISTS public.idx_service_pricing_category;

-- =====================================================
-- 2. CONSOLIDATE MULTIPLE PERMISSIVE POLICIES
-- =====================================================

-- ========== PROFILES TABLE ==========
-- Consolidate: "Users can view own profile" + "Admins can view all profiles"
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

CREATE POLICY "Users can view profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = id 
    OR 
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid())
      AND p.is_admin = true
    )
  );

-- ========== PARTICIPANTS TABLE ==========
-- Already has consolidated policy from previous migration, no change needed

-- ========== AGREEMENT_ACCEPTANCES TABLE ==========
-- Consolidate: "Users can view own acceptances" + "Admins can view all agreement acceptances"
DROP POLICY IF EXISTS "Users can view own acceptances" ON public.agreement_acceptances;
DROP POLICY IF EXISTS "Admins can view all agreement acceptances" ON public.agreement_acceptances;

CREATE POLICY "Users can view acceptances"
  ON public.agreement_acceptances FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  );

-- ========== ANALYTICS_EVENTS TABLE ==========
-- Consolidate: "Users can view own events" + "Admins can view all events"
DROP POLICY IF EXISTS "Users can view own events" ON public.analytics_events;
DROP POLICY IF EXISTS "Admins can view all events" ON public.analytics_events;

CREATE POLICY "Users can view events"
  ON public.analytics_events FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  );

-- ========== ANALYTICS_PAGE_VIEWS TABLE ==========
-- Consolidate: "Users can view own page views" + "Admins can view all page views"
DROP POLICY IF EXISTS "Users can view own page views" ON public.analytics_page_views;
DROP POLICY IF EXISTS "Admins can view all page views" ON public.analytics_page_views;

CREATE POLICY "Users can view page views"
  ON public.analytics_page_views FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  );

-- ========== ANALYTICS_SESSIONS TABLE ==========
-- Consolidate: "Users can view own sessions" + "Admins can view all sessions"
DROP POLICY IF EXISTS "Users can view own sessions" ON public.analytics_sessions;
DROP POLICY IF EXISTS "Admins can view all sessions" ON public.analytics_sessions;

CREATE POLICY "Users can view sessions"
  ON public.analytics_sessions FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  );

-- ========== COOKIE_CONSENTS TABLE ==========
-- Consolidate: "Users can view own consent" + "Admins can view all consents"
DROP POLICY IF EXISTS "Users can view own consent" ON public.cookie_consents;
DROP POLICY IF EXISTS "Admins can view all consents" ON public.cookie_consents;

CREATE POLICY "Users can view consents"
  ON public.cookie_consents FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  );

-- ========== DOCUMENTS TABLE ==========
-- Consolidate: "Users can view own documents" + "Admins can view all documents"
DROP POLICY IF EXISTS "Users can view own documents" ON public.documents;
DROP POLICY IF EXISTS "Admins can view all documents" ON public.documents;

CREATE POLICY "Users can view documents"
  ON public.documents FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  );

-- ========== SERVICE_PRICING TABLE ==========
-- Consolidate: "Anyone can view active pricing" + "Authenticated users can view active pricing"
DROP POLICY IF EXISTS "Anyone can view active pricing" ON public.service_pricing;
DROP POLICY IF EXISTS "Authenticated users can view active pricing" ON public.service_pricing;

CREATE POLICY "All users can view active pricing"
  ON public.service_pricing FOR SELECT
  TO authenticated
  USING (active = true);

-- ========== SUPPORT_REQUESTS TABLE ==========
-- Consolidate SELECT: "Users can view own requests" + "Admins can view all support requests"
DROP POLICY IF EXISTS "Users can view own requests" ON public.support_requests;
DROP POLICY IF EXISTS "Admins can view all support requests" ON public.support_requests;

CREATE POLICY "Users can view requests"
  ON public.support_requests FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  );

-- Consolidate UPDATE: "Users can update own requests" + "Admins can update all support requests"
DROP POLICY IF EXISTS "Users can update own requests" ON public.support_requests;
DROP POLICY IF EXISTS "Admins can update all support requests" ON public.support_requests;

CREATE POLICY "Users can update requests"
  ON public.support_requests FOR UPDATE
  TO authenticated
  USING (
    (SELECT auth.uid()) = user_id
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (SELECT auth.uid())
      AND profiles.is_admin = true
    )
  );
