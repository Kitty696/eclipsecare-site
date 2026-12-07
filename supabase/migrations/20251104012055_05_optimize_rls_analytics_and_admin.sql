/*
  # Optimize RLS Policies - Part 4: Analytics and Admin Tables
  
  Optimizes cookie consents, analytics, and admin audit log policies.
*/

-- COOKIE_CONSENTS TABLE
DROP POLICY IF EXISTS "Users can view own consent" ON public.cookie_consents;
CREATE POLICY "Users can view own consent" 
  ON public.cookie_consents FOR SELECT 
  TO authenticated 
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own consent" ON public.cookie_consents;
CREATE POLICY "Users can update own consent" 
  ON public.cookie_consents FOR UPDATE 
  TO authenticated 
  USING ((select auth.uid()) = user_id) 
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Admins can view all consents" ON public.cookie_consents;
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

-- ANALYTICS_PAGE_VIEWS TABLE
DROP POLICY IF EXISTS "Users can view own page views" ON public.analytics_page_views;
CREATE POLICY "Users can view own page views" 
  ON public.analytics_page_views FOR SELECT 
  TO authenticated 
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Admins can view all page views" ON public.analytics_page_views;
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

-- ANALYTICS_EVENTS TABLE
DROP POLICY IF EXISTS "Users can view own events" ON public.analytics_events;
CREATE POLICY "Users can view own events" 
  ON public.analytics_events FOR SELECT 
  TO authenticated 
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Admins can view all events" ON public.analytics_events;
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

-- ANALYTICS_SESSIONS TABLE
DROP POLICY IF EXISTS "Users can view own sessions" ON public.analytics_sessions;
CREATE POLICY "Users can view own sessions" 
  ON public.analytics_sessions FOR SELECT 
  TO authenticated 
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Admins can view all sessions" ON public.analytics_sessions;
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

-- ADMIN_AUDIT_LOG TABLE
DROP POLICY IF EXISTS "Admins can view all audit logs" ON public.admin_audit_log;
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

DROP POLICY IF EXISTS "Admins can insert audit logs" ON public.admin_audit_log;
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
