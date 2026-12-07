/*
  # Portal access rules, document storage, and protection of admin rights

  Puts the participant portal's access rules into one known, tested state.

  1. Admin check
    - `is_admin()` answers "is the signed-in person an admin?" without the
      rules on `profiles` having to look at `profiles` again (which Postgres
      rejects as "infinite recursion").

  2. Access rules on the four portal tables
    - `profiles`, `documents`, `support_requests`, `agreement_acceptances`:
      every existing rule is removed and this set is created in its place.
    - A participant can see and add only their own rows, update their own
      profile, and delete their own documents.
    - An admin can see every row, and can update support requests.
    - Nobody who is not signed in can see or change anything.

  3. Admin rights
    - Admins are made in the Supabase dashboard, not through the website.
      If a participant's request tries to change `is_admin` or `role`, that
      part is ignored (the rest of their update still goes through).
    - New profiles always start as an ordinary participant.

  4. Document storage
    - Creates the private `documents` storage bucket if it is missing, with a
      10 MB limit per file.
    - A participant can add, open and delete files in their own folder only
      (the folder is named after their user id). Admins can open every file.

  Safe to run more than once.
*/

-- 1. Admin check ----------------------------------------------------------

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role text DEFAULT 'participant';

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

-- 2. Access rules on the portal tables --------------------------------------

DO $$
DECLARE
  old_rule record;
BEGIN
  FOR old_rule IN
    SELECT policyname, tablename
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('profiles', 'documents', 'support_requests', 'agreement_acceptances')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', old_rule.policyname, old_rule.tablename);
  END LOOP;
END $$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agreement_acceptances ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "People see their own profile, admins see all"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id OR (select public.is_admin()));

CREATE POLICY "People create their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "People update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- documents
CREATE POLICY "People see their own documents, admins see all"
  ON public.documents FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id OR (select public.is_admin()));

CREATE POLICY "People add their own documents"
  ON public.documents FOR INSERT
  TO authenticated
  WITH CHECK (
    (select auth.uid()) = user_id
    AND file_path LIKE (select auth.uid())::text || '/%'
  );

CREATE POLICY "People delete their own documents"
  ON public.documents FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- support_requests
CREATE POLICY "People see their own requests, admins see all"
  ON public.support_requests FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id OR (select public.is_admin()));

CREATE POLICY "People send their own requests"
  ON public.support_requests FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND status = 'open');

CREATE POLICY "Admins update requests"
  ON public.support_requests FOR UPDATE
  TO authenticated
  USING ((select public.is_admin()))
  WITH CHECK ((select public.is_admin()));

-- agreement_acceptances
CREATE POLICY "People see their own confirmations, admins see all"
  ON public.agreement_acceptances FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id OR (select public.is_admin()));

CREATE POLICY "People record their own confirmations"
  ON public.agreement_acceptances FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- 3. Admin rights ------------------------------------------------------------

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
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_privileges();

-- 4. Document storage ----------------------------------------------------------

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
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'documents'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

CREATE POLICY "Participants and admins can open portal files"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'documents'
    AND (
      (storage.foldername(name))[1] = (select auth.uid())::text
      OR (select public.is_admin())
    )
  );

CREATE POLICY "Participants can delete their own files"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'documents'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );
