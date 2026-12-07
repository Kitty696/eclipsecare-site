/*
  # Optimize RLS Policies - Part 1: Profiles, Participants, Support Coordinators
  
  Wraps auth.uid() calls with (select auth.uid()) to prevent re-evaluation for each row.
  This significantly improves query performance at scale.
*/

-- PROFILES TABLE
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" 
  ON public.profiles FOR SELECT 
  TO authenticated 
  USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  TO authenticated 
  USING ((select auth.uid()) = id) 
  WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" 
  ON public.profiles FOR INSERT 
  TO authenticated 
  WITH CHECK ((select auth.uid()) = id);

-- PARTICIPANTS TABLE
DROP POLICY IF EXISTS "Participants can view own profile" ON public.participants;
CREATE POLICY "Participants can view own profile" 
  ON public.participants FOR SELECT 
  TO authenticated 
  USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Participants can update own profile" ON public.participants;
CREATE POLICY "Participants can update own profile" 
  ON public.participants FOR UPDATE 
  TO authenticated 
  USING ((select auth.uid()) = id) 
  WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Support coordinators can view assigned participants" ON public.participants;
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

-- SUPPORT_COORDINATORS TABLE
DROP POLICY IF EXISTS "Support coordinators can view own profile" ON public.support_coordinators;
CREATE POLICY "Support coordinators can view own profile" 
  ON public.support_coordinators FOR SELECT 
  TO authenticated 
  USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Support coordinators can update own profile" ON public.support_coordinators;
CREATE POLICY "Support coordinators can update own profile" 
  ON public.support_coordinators FOR UPDATE 
  TO authenticated 
  USING ((select auth.uid()) = id) 
  WITH CHECK ((select auth.uid()) = id);
