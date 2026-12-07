/*
  # Eclipsecare database

  Everything the website needs, for a new, empty Supabase project.
  Paste the whole file into the Supabase SQL Editor and press Run.
  Safe to run more than once.

  ## What it creates

  Participant portal
    - `profiles`               one row per person with a portal account
    - `documents`              a record of each file a participant uploads
    - `support_requests`       requests sent from the portal
    - `agreement_acceptances`  which agreements and policies a person has confirmed
    - a private storage bucket, `documents`, for the files themselves (10 MB a file)

  Public website
    - `enquiries`              messages, referrals and feedback from the website's forms
    - `cookie_consents`        a record of each cookie choice
    - `analytics_sessions`, `analytics_page_views`, `analytics_events`
                               visit counting, only for visitors who allowed it

  ## Who can do what

    - A visitor who is not signed in can only ADD a row to `enquiries`,
      `cookie_consents`, `analytics_page_views` and `analytics_events`, and
      start a visit through `start_visit()`. They cannot read, change or
      delete anything.
    - A signed-in participant can see and add only their own rows in the portal
      tables, update their own profile, and delete their own documents and files.
    - An admin can see everything, and can change the status of an enquiry or a
      support request.
    - Admins are made in the Supabase dashboard only. The website cannot grant
      admin rights: the `is_admin` and `role` fields are not writable through
      it, and a trigger keeps them unchanged as a second line of defence.
*/

-- ============================================================================
-- 1. Tables
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 1 AND 200),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 60),
  ndis_number text CHECK (ndis_number IS NULL OR char_length(ndis_number) <= 30),
  date_of_birth date,
  address text CHECK (address IS NULL OR char_length(address) <= 1000),
  emergency_contact_name text CHECK (emergency_contact_name IS NULL OR char_length(emergency_contact_name) <= 200),
  emergency_contact_phone text CHECK (emergency_contact_phone IS NULL OR char_length(emergency_contact_phone) <= 60),
  is_admin boolean NOT NULL DEFAULT false,
  role text NOT NULL DEFAULT 'participant',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_name text NOT NULL CHECK (char_length(file_name) BETWEEN 1 AND 500),
  file_path text NOT NULL CHECK (char_length(file_path) BETWEEN 1 AND 1000),
  file_size bigint NOT NULL CHECK (file_size >= 0),
  file_type text NOT NULL CHECK (char_length(file_type) <= 200),
  category text NOT NULL DEFAULT 'general' CHECK (char_length(category) <= 50),
  description text CHECK (description IS NULL OR char_length(description) <= 2000),
  uploaded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS documents_user_id_idx ON public.documents (user_id);

CREATE TABLE IF NOT EXISTS public.support_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject text NOT NULL CHECK (char_length(subject) BETWEEN 1 AND 300),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 10000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS support_requests_user_id_idx ON public.support_requests (user_id);

CREATE TABLE IF NOT EXISTS public.agreement_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  agreement_type text NOT NULL CHECK (agreement_type IN ('terms_of_service', 'privacy_policy', 'code_of_conduct', 'service_agreement')),
  version text NOT NULL DEFAULT '1.0' CHECK (char_length(version) <= 20),
  accepted_at timestamptz NOT NULL DEFAULT now(),
  ip_address text
);
CREATE INDEX IF NOT EXISTS agreement_acceptances_user_id_idx ON public.agreement_acceptances (user_id);

CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL DEFAULT 'enquiry' CHECK (kind IN ('enquiry', 'referral', 'feedback')),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'done')),
  role text CHECK (role IS NULL OR char_length(role) <= 200),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  organisation text CHECK (organisation IS NULL OR char_length(organisation) <= 200),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 40),
  email text CHECK (email IS NULL OR char_length(email) <= 320),
  preferred_contact text CHECK (preferred_contact IS NULL OR char_length(preferred_contact) <= 100),
  participant_name text CHECK (participant_name IS NULL OR char_length(participant_name) <= 200),
  consent_confirmed boolean,
  area text CHECK (area IS NULL OR char_length(area) <= 200),
  supporter text CHECK (supporter IS NULL OR char_length(supporter) <= 300),
  services text[] NOT NULL DEFAULT '{}' CHECK (cardinality(services) <= 30),
  message text CHECK (message IS NULL OR char_length(message) <= 5000),
  page text CHECK (page IS NULL OR char_length(page) <= 500)
);
CREATE INDEX IF NOT EXISTS enquiries_created_at_idx ON public.enquiries (created_at DESC);

CREATE TABLE IF NOT EXISTS public.cookie_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL CHECK (char_length(session_id) <= 100),
  necessary_cookies boolean NOT NULL DEFAULT true,
  analytics_cookies boolean NOT NULL DEFAULT false,
  marketing_cookies boolean NOT NULL DEFAULT false,
  preferences_cookies boolean NOT NULL DEFAULT false,
  ip_address text,
  user_agent text CHECK (user_agent IS NULL OR char_length(user_agent) <= 1000),
  consent_date timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS cookie_consents_user_id_idx ON public.cookie_consents (user_id);

CREATE TABLE IF NOT EXISTS public.analytics_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text UNIQUE NOT NULL CHECK (char_length(session_id) <= 100),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  first_seen timestamptz NOT NULL DEFAULT now(),
  last_seen timestamptz NOT NULL DEFAULT now(),
  page_count integer NOT NULL DEFAULT 0,
  event_count integer NOT NULL DEFAULT 0,
  entry_page text CHECK (entry_page IS NULL OR char_length(entry_page) <= 1000),
  exit_page text,
  referrer text CHECK (referrer IS NULL OR char_length(referrer) <= 2000),
  device_type text CHECK (device_type IS NULL OR char_length(device_type) <= 20),
  browser text CHECK (browser IS NULL OR char_length(browser) <= 40)
);
CREATE INDEX IF NOT EXISTS analytics_sessions_first_seen_idx ON public.analytics_sessions (first_seen);
CREATE INDEX IF NOT EXISTS analytics_sessions_user_id_idx ON public.analytics_sessions (user_id);

CREATE TABLE IF NOT EXISTS public.analytics_page_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id text NOT NULL CHECK (char_length(session_id) <= 100),
  page_path text NOT NULL CHECK (char_length(page_path) <= 1000),
  page_title text CHECK (page_title IS NULL OR char_length(page_title) <= 500),
  referrer text CHECK (referrer IS NULL OR char_length(referrer) <= 2000),
  device_type text NOT NULL CHECK (char_length(device_type) <= 20),
  browser text CHECK (browser IS NULL OR char_length(browser) <= 40),
  duration_seconds integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS analytics_page_views_created_at_idx ON public.analytics_page_views (created_at);
CREATE INDEX IF NOT EXISTS analytics_page_views_session_id_idx ON public.analytics_page_views (session_id);
CREATE INDEX IF NOT EXISTS analytics_page_views_user_id_idx ON public.analytics_page_views (user_id);

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id text NOT NULL CHECK (char_length(session_id) <= 100),
  event_type text NOT NULL CHECK (char_length(event_type) <= 100),
  event_category text NOT NULL CHECK (char_length(event_category) <= 100),
  event_label text CHECK (event_label IS NULL OR char_length(event_label) <= 500),
  event_value text CHECK (event_value IS NULL OR char_length(event_value) <= 1000),
  page_path text NOT NULL CHECK (char_length(page_path) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS analytics_events_created_at_idx ON public.analytics_events (created_at);
CREATE INDEX IF NOT EXISTS analytics_events_session_id_idx ON public.analytics_events (session_id);
CREATE INDEX IF NOT EXISTS analytics_events_user_id_idx ON public.analytics_events (user_id);

-- ============================================================================
-- 2. Functions and triggers
-- ============================================================================

-- "Is the signed-in person an admin?" Runs with the owner's rights so the rules
-- on `profiles` can use it without looking at `profiles` again themselves.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(
    (SELECT p.is_admin FROM public.profiles p WHERE p.id = auth.uid()),
    false
  );
$$;

-- Keeps `updated_at` current.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_updated_at ON public.profiles;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON public.support_requests;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.support_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Admin rights cannot be changed through the website.
CREATE OR REPLACE FUNCTION public.protect_profile_privileges()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  caller uuid := auth.uid();
  -- How the request arrived: 'anon' or 'authenticated' for the website,
  -- 'service_role' for a server-side key, empty for the Supabase dashboard.
  api_role text := COALESCE(
    NULLIF(current_setting('request.jwt.claim.role', true), ''),
    NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
    ''
  );
  caller_is_admin boolean := false;
BEGIN
  -- The Supabase dashboard and server-side keys are trusted.
  IF caller IS NULL AND api_role NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  -- So is someone who is already an admin.
  IF caller IS NOT NULL THEN
    SELECT COALESCE(p.is_admin, false) INTO caller_is_admin
    FROM public.profiles p WHERE p.id = caller;
    IF COALESCE(caller_is_admin, false) THEN
      RETURN NEW;
    END IF;
  END IF;

  -- Everyone else keeps whatever rights the profile already had.
  IF TG_OP = 'INSERT' THEN
    NEW.is_admin := false;
    NEW.role := 'participant';
  ELSE
    NEW.is_admin := OLD.is_admin;
    NEW.role := OLD.role;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_privileges ON public.profiles;
CREATE TRIGGER protect_profile_privileges
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_privileges();

-- Visit counting: keep each session's totals up to date.
CREATE OR REPLACE FUNCTION public.update_session_on_page_view()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.analytics_sessions
  SET last_seen = NEW.created_at,
      page_count = page_count + 1,
      exit_page = NEW.page_path
  WHERE session_id = NEW.session_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_session_on_page_view ON public.analytics_page_views;
CREATE TRIGGER update_session_on_page_view
  AFTER INSERT ON public.analytics_page_views
  FOR EACH ROW EXECUTE FUNCTION public.update_session_on_page_view();

CREATE OR REPLACE FUNCTION public.update_session_on_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.analytics_sessions
  SET last_seen = NEW.created_at,
      event_count = event_count + 1
  WHERE session_id = NEW.session_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_session_on_event ON public.analytics_events;
CREATE TRIGGER update_session_on_event
  AFTER INSERT ON public.analytics_events
  FOR EACH ROW EXECUTE FUNCTION public.update_session_on_event();

-- Starts a visit. The website calls this once per browser session; calling it
-- again for the same session does nothing. It is the only way a visit row is
-- created, so visitors need no access to the `analytics_sessions` table itself.
CREATE OR REPLACE FUNCTION public.start_visit(
  p_session_id text,
  p_entry_page text DEFAULT NULL,
  p_referrer text DEFAULT NULL,
  p_device_type text DEFAULT NULL,
  p_browser text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.analytics_sessions (session_id, user_id, entry_page, referrer, device_type, browser)
  VALUES (p_session_id, auth.uid(), p_entry_page, p_referrer, p_device_type, p_browser)
  ON CONFLICT (session_id) DO NOTHING;
END;
$$;

-- Totals for the admin "Website visits" page. They run with the caller's own
-- rights, so only an admin gets any rows back.
CREATE OR REPLACE FUNCTION public.get_top_pages(start_date timestamptz)
RETURNS TABLE (page_path text, count bigint)
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT v.page_path, count(*)
  FROM public.analytics_page_views v
  WHERE v.created_at >= start_date
  GROUP BY v.page_path
  ORDER BY count(*) DESC
  LIMIT 20;
$$;

CREATE OR REPLACE FUNCTION public.get_device_breakdown(start_date timestamptz)
RETURNS TABLE (device_type text, count bigint)
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT s.device_type, count(*)
  FROM public.analytics_sessions s
  WHERE s.first_seen >= start_date
  GROUP BY s.device_type
  ORDER BY count(*) DESC;
$$;

CREATE OR REPLACE FUNCTION public.get_browser_breakdown(start_date timestamptz)
RETURNS TABLE (browser text, count bigint)
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT s.browser, count(*)
  FROM public.analytics_sessions s
  WHERE s.first_seen >= start_date AND s.browser IS NOT NULL
  GROUP BY s.browser
  ORDER BY count(*) DESC;
$$;

-- ============================================================================
-- 3. Access rules (row level security)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agreement_acceptances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cookie_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_page_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Start from a clean slate so running this again cannot leave an old rule behind.
DO $$
DECLARE
  old_rule record;
BEGIN
  FOR old_rule IN
    SELECT policyname, tablename
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN (
        'profiles', 'documents', 'support_requests', 'agreement_acceptances', 'enquiries',
        'cookie_consents', 'analytics_sessions', 'analytics_page_views', 'analytics_events'
      )
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', old_rule.policyname, old_rule.tablename);
  END LOOP;
END $$;

-- profiles
CREATE POLICY "People see their own profile, admins see all"
  ON public.profiles FOR SELECT TO authenticated
  USING ((select auth.uid()) = id OR (select public.is_admin()));

CREATE POLICY "People create their own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "People update their own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- documents
CREATE POLICY "People see their own documents, admins see all"
  ON public.documents FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id OR (select public.is_admin()));

CREATE POLICY "People add their own documents"
  ON public.documents FOR INSERT TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND file_path LIKE (select auth.uid())::text || '/%'
  );

CREATE POLICY "People delete their own documents"
  ON public.documents FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- support_requests
CREATE POLICY "People see their own requests, admins see all"
  ON public.support_requests FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id OR (select public.is_admin()));

CREATE POLICY "People send their own requests"
  ON public.support_requests FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND status = 'open');

CREATE POLICY "Admins update requests"
  ON public.support_requests FOR UPDATE TO authenticated
  USING ((select public.is_admin()))
  WITH CHECK ((select public.is_admin()));

-- agreement_acceptances
CREATE POLICY "People see their own confirmations, admins see all"
  ON public.agreement_acceptances FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id OR (select public.is_admin()));

CREATE POLICY "People record their own confirmations"
  ON public.agreement_acceptances FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- enquiries
CREATE POLICY "Anyone can send an enquiry"
  ON public.enquiries FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'new');

CREATE POLICY "Admins see enquiries"
  ON public.enquiries FOR SELECT TO authenticated
  USING ((select public.is_admin()));

CREATE POLICY "Admins update enquiries"
  ON public.enquiries FOR UPDATE TO authenticated
  USING ((select public.is_admin()))
  WITH CHECK ((select public.is_admin()));

-- cookie_consents and visit counting: anyone can add a row about themselves,
-- only admins can read.
CREATE POLICY "Anyone can record a cookie choice"
  ON public.cookie_consents FOR INSERT TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = (select auth.uid()));

CREATE POLICY "Admins see cookie choices"
  ON public.cookie_consents FOR SELECT TO authenticated
  USING ((select public.is_admin()));

CREATE POLICY "Admins see visits"
  ON public.analytics_sessions FOR SELECT TO authenticated
  USING ((select public.is_admin()));

CREATE POLICY "Anyone can record a page view"
  ON public.analytics_page_views FOR INSERT TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = (select auth.uid()));

CREATE POLICY "Admins see page views"
  ON public.analytics_page_views FOR SELECT TO authenticated
  USING ((select public.is_admin()));

CREATE POLICY "Anyone can record an event"
  ON public.analytics_events FOR INSERT TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = (select auth.uid()));

CREATE POLICY "Admins see events"
  ON public.analytics_events FOR SELECT TO authenticated
  USING ((select public.is_admin()));

-- ============================================================================
-- 4. Permissions
--    The rules above decide WHICH rows. These decide which tables and columns
--    the website may touch at all. Nothing is granted that the site does not use.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

REVOKE ALL ON
  public.profiles, public.documents, public.support_requests, public.agreement_acceptances,
  public.enquiries, public.cookie_consents,
  public.analytics_sessions, public.analytics_page_views, public.analytics_events
FROM PUBLIC, anon, authenticated;

GRANT ALL ON
  public.profiles, public.documents, public.support_requests, public.agreement_acceptances,
  public.enquiries, public.cookie_consents,
  public.analytics_sessions, public.analytics_page_views, public.analytics_events
TO service_role;

-- Visitors who are not signed in: add only.
GRANT INSERT ON
  public.enquiries, public.cookie_consents,
  public.analytics_page_views, public.analytics_events
TO anon;

-- Signed-in people.
GRANT SELECT ON public.profiles TO authenticated;
GRANT INSERT (id, full_name, phone, ndis_number, date_of_birth, address, emergency_contact_name, emergency_contact_phone)
  ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, ndis_number, date_of_birth, address, emergency_contact_name, emergency_contact_phone)
  ON public.profiles TO authenticated;

GRANT SELECT, INSERT, DELETE ON public.documents TO authenticated;

GRANT SELECT, INSERT ON public.support_requests TO authenticated;
GRANT UPDATE (status) ON public.support_requests TO authenticated;

GRANT SELECT, INSERT ON public.agreement_acceptances TO authenticated;

GRANT SELECT, INSERT ON public.enquiries TO authenticated;
GRANT UPDATE (status) ON public.enquiries TO authenticated;

GRANT SELECT, INSERT ON
  public.cookie_consents, public.analytics_page_views, public.analytics_events
TO authenticated;
GRANT SELECT ON public.analytics_sessions TO authenticated;

-- Functions.
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_top_pages(timestamptz) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_device_breakdown(timestamptz) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_browser_breakdown(timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_top_pages(timestamptz) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_device_breakdown(timestamptz) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_browser_breakdown(timestamptz) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.start_visit(text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.start_visit(text, text, text, text, text) TO anon, authenticated, service_role;

-- Trigger functions are never called directly.
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_profile_privileges() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_session_on_page_view() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_session_on_event() FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 5. Storage for uploaded documents
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('documents', 'documents', false, 10485760)
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 10485760;

-- Remove any earlier rules written for this bucket, then create the known set.
DO $$
DECLARE
  old_rule record;
BEGIN
  FOR old_rule IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND (qual LIKE '%''documents''%' OR with_check LIKE '%''documents''%')
  LOOP
    EXECUTE format('DROP POLICY %I ON storage.objects', old_rule.policyname);
  END LOOP;
END $$;

CREATE POLICY "Participants can add files to their own folder"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'documents'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

CREATE POLICY "Participants and admins can open portal files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'documents'
    AND (
      (storage.foldername(name))[1] = (select auth.uid())::text
      OR (select public.is_admin())
    )
  );

CREATE POLICY "Participants can delete their own files"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'documents'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );
