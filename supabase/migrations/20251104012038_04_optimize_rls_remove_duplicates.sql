/*
  # Optimize RLS Policies - Part 3: Remove Duplicates and Optimize User Tables
  
  Removes duplicate policies and optimizes remaining policies with select wrapping.
*/

-- DOCUMENTS TABLE
DROP POLICY IF EXISTS "Users can view own documents" ON public.documents;
CREATE POLICY "Users can view own documents" 
  ON public.documents FOR SELECT 
  TO authenticated 
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own documents" ON public.documents;
CREATE POLICY "Users can insert own documents" 
  ON public.documents FOR INSERT 
  TO authenticated 
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own documents" ON public.documents;
CREATE POLICY "Users can update own documents" 
  ON public.documents FOR UPDATE 
  TO authenticated 
  USING ((select auth.uid()) = user_id) 
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own documents" ON public.documents;
CREATE POLICY "Users can delete own documents" 
  ON public.documents FOR DELETE 
  TO authenticated 
  USING ((select auth.uid()) = user_id);

-- SUPPORT_REQUESTS TABLE - Remove duplicates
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

-- AGREEMENT_ACCEPTANCES TABLE - Remove duplicates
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
