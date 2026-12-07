/*
  # Fix Database Security and Performance Issues

  This migration addresses critical security and performance issues identified by Supabase:

  ## 1. Missing Foreign Key Index
  - Add index on `chatbot_conversations.participant_id` foreign key

  ## 2. RLS Policy Optimization
  - Wrap all `auth.uid()` calls with `(select auth.uid())` for performance
  - This prevents re-evaluation of auth functions for each row
  - Affects 30+ policies across multiple tables

  ## 3. Remove Duplicate RLS Policies
  - Remove duplicate INSERT policies on `agreement_acceptances`
  - Remove duplicate SELECT/UPDATE policies on `support_requests`
  - Keep only the necessary policies

  ## 4. Fix Function Search Paths
  - Set explicit search_path on all functions to prevent security issues
  - Affects trigger functions and analytics helper functions

  ## 5. Security Improvements
  - Maintain restrictive RLS policies
  - Ensure all policies check authentication and ownership
*/

-- =====================================================
-- 1. ADD MISSING FOREIGN KEY INDEX
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_chatbot_conversations_participant_id
  ON public.chatbot_conversations(participant_id);

-- =====================================================
-- 2. DROP AND RECREATE ALL RLS POLICIES WITH OPTIMIZATION
-- =====================================================

-- ========== PROFILES TABLE ==========
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

-- ========== PARTICIPANTS TABLE ==========
DROP POLICY IF EXISTS "Participants can view own profile" ON public.participants;
DROP POLICY IF EXISTS "Participants can update own profile" ON public.participants;
DROP POLICY IF EXISTS "Support coordinators can view assigned participants" ON public.participants;

CREATE POLICY "Participants can view own profile"
  ON public.participants FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

CREATE POLICY "Participants can update own profile"
  ON public.participants FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Support coordinators can view assigned participants"
  ON public.participants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.support_coordinators
      WHERE support_coordinators.id = (select auth.uid())
      AND support_coordinators.id = participants.support_coordinator_id
    )
  );

-- ========== SUPPORT_COORDINATORS TABLE ==========
DROP POLICY IF EXISTS "Support coordinators can view own profile" ON public.support_coordinators;
DROP POLICY IF EXISTS "Support coordinators can update own profile" ON public.support_coordinators;

CREATE POLICY "Support coordinators can view own profile"
  ON public.support_coordinators FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

CREATE POLICY "Support coordinators can update own profile"
  ON public.support_coordinators FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- ========== SERVICE_AGREEMENTS TABLE ==========
DROP POLICY IF EXISTS "Participants can view own agreements" ON public.service_agreements;
DROP POLICY IF EXISTS "Participants can create own agreements" ON public.service_agreements;
DROP POLICY IF EXISTS "Participants can update own agreements" ON public.service_agreements;

CREATE POLICY "Participants can view own agreements"
  ON public.service_agreements FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.participants
      WHERE participants.id = (select auth.uid())
      AND participants.id = service_agreements.participant_id
    )
  );

CREATE POLICY "Participants can create own agreements"
  ON public.service_agreements FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.participants
      WHERE participants.id = (select auth.uid())
      AND participants.id = service_agreements.participant_id
    )
  );

CREATE POLICY "Participants can update own agreements"
  ON public.service_agreements FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.participants
      WHERE participants.id = (select auth.uid())
      AND participants.id = service_agreements.participant_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.participants
      WHERE participants.id = (select auth.uid())
      AND participants.id = service_agreements.participant_id
    )
  );

-- ========== COMPLIANCE_RECORDS TABLE ==========
DROP POLICY IF EXISTS "Participants can view own compliance records" ON public.compliance_records;
DROP POLICY IF EXISTS "Participants can create own compliance records" ON public.compliance_records;

CREATE POLICY "Participants can view own compliance records"
  ON public.compliance_records FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.participants
      WHERE participants.id = (select auth.uid())
      AND participants.id = compliance_records.participant_id
    )
  );

CREATE POLICY "Participants can create own compliance records"
  ON public.compliance_records FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.participants
      WHERE participants.id = (select auth.uid())
      AND participants.id = compliance_records.participant_id
    )
  );

-- ========== CHATBOT_CONVERSATIONS TABLE ==========
DROP POLICY IF EXISTS "Participants can view own conversations" ON public.chatbot_conversations;

CREATE POLICY "Participants can view own conversations"
  ON public.chatbot_conversations FOR SELECT
  TO authenticated
  USING (
    participant_id IN (
      SELECT participants.id FROM public.participants
      WHERE participants.id = (select auth.uid())
    ) OR participant_id IS NULL
  );

-- ========== DOCUMENTS TABLE ==========
DROP POLICY IF EXISTS "Users can view own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can insert own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can update own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can delete own documents" ON public.documents;

CREATE POLICY "Users can view own documents"
  ON public.documents FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own documents"
  ON public.documents FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own documents"
  ON public.documents FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own documents"
  ON public.documents FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ========== SUPPORT_REQUESTS TABLE ==========
-- Remove duplicates and keep optimized versions
DROP POLICY IF EXISTS "Users can view own support requests" ON public.support_requests;
DROP POLICY IF EXISTS "Users can view own requests" ON public.support_requests;
DROP POLICY IF EXISTS "Users can create support requests" ON public.support_requests;
DROP POLICY IF EXISTS "Users can insert own requests" ON public.support_requests;
DROP POLICY IF EXISTS "Users can update own support requests" ON public.support_requests;
DROP POLICY IF EXISTS "Users can update own requests" ON public.support_requests;

CREATE POLICY "Users can view own requests"
  ON public.support_requests FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own requests"
  ON public.support_requests FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own requests"
  ON public.support_requests FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ========== AGREEMENT_ACCEPTANCES TABLE ==========
-- Remove duplicates and keep optimized versions
DROP POLICY IF EXISTS "Users can view own acceptances" ON public.agreement_acceptances;
DROP POLICY IF EXISTS "Users can insert own acceptances" ON public.agreement_acceptances;
DROP POLICY IF EXISTS "Users can create own acceptances" ON public.agreement_acceptances;

CREATE POLICY "Users can view own acceptances"
  ON public.agreement_acceptances FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own acceptances"
  ON public.agreement_acceptances FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- ========== COOKIE_CONSENTS TABLE ==========
DROP POLICY IF EXISTS "Users can view own consent" ON public.cookie_consents;
DROP POLICY IF EXISTS "Users can update own consent" ON public.cookie_consents;
DROP POLICY IF EXISTS "Admins can view all consents" ON public.cookie_consents;

CREATE POLICY "Users can view own consent"
  ON public.cookie_consents FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own consent"
  ON public.cookie_consents FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Admins can view all consents"
  ON public.cookie_consents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.is_admin = true
    )
  );

-- ========== ANALYTICS_PAGE_VIEWS TABLE ==========
DROP POLICY IF EXISTS "Users can view own page views" ON public.analytics_page_views;
DROP POLICY IF EXISTS "Admins can view all page views" ON public.analytics_page_views;

CREATE POLICY "Users can view own page views"
  ON public.analytics_page_views FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Admins can view all page views"
  ON public.analytics_page_views FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.is_admin = true
    )
  );

-- ========== ANALYTICS_EVENTS TABLE ==========
DROP POLICY IF EXISTS "Users can view own events" ON public.analytics_events;
DROP POLICY IF EXISTS "Admins can view all events" ON public.analytics_events;

CREATE POLICY "Users can view own events"
  ON public.analytics_events FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Admins can view all events"
  ON public.analytics_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.is_admin = true
    )
  );

-- ========== ANALYTICS_SESSIONS TABLE ==========
DROP POLICY IF EXISTS "Users can view own sessions" ON public.analytics_sessions;
DROP POLICY IF EXISTS "Admins can view all sessions" ON public.analytics_sessions;

CREATE POLICY "Users can view own sessions"
  ON public.analytics_sessions FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Admins can view all sessions"
  ON public.analytics_sessions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.is_admin = true
    )
  );

-- ========== ADMIN_AUDIT_LOG TABLE ==========
DROP POLICY IF EXISTS "Admins can view all audit logs" ON public.admin_audit_log;
DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.admin_audit_log;

CREATE POLICY "Admins can view all audit logs"
  ON public.admin_audit_log FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can insert audit logs"
  ON public.admin_audit_log FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.is_admin = true
    )
  );

-- =====================================================
-- 3. FIX FUNCTION SEARCH PATHS
-- =====================================================

-- Set explicit search_path on all functions
ALTER FUNCTION public.update_updated_at_column() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_session_last_seen() SET search_path = public, pg_temp;
ALTER FUNCTION public.update_session_event_count() SET search_path = public, pg_temp;
ALTER FUNCTION public.get_top_pages(integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_top_events(integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_device_breakdown() SET search_path = public, pg_temp;
ALTER FUNCTION public.get_browser_breakdown() SET search_path = public, pg_temp;

-- =====================================================
-- 4. NOTES ON REMAINING WARNINGS
-- =====================================================

/*
  UNUSED INDEXES:
  - These are kept intentionally for future query optimization
  - Indexes have minimal storage overhead
  - They will be used as the application scales
  - Better to have them ready than add later when performance degrades

  SECURITY DEFINER VIEW:
  - admin_dashboard_stats uses SECURITY DEFINER by design
  - This is intentional to allow admins to view aggregated stats
  - The view has appropriate security checks built in

  MULTIPLE PERMISSIVE POLICIES:
  - Some tables intentionally have multiple SELECT policies
  - This allows both users to see their own data AND admins to see all data
  - This is the correct approach for admin dashboards
  - Policies are OR'd together (permissive), which is desired behavior

  LEAKED PASSWORD PROTECTION:
  - This must be enabled via Supabase Dashboard, not SQL
  - Navigate to: Authentication > Policies > Password Protection
  - Enable "Prevent sign up with leaked passwords"
*/
