/*
  # Fix RLS Policies - Remove Infinite Recursion

  1. Problem
    - RLS policies with nested profile queries cause infinite recursion
  
  2. Solution
    - Use security definer function to safely check admin status
    - Separate user and admin policies
    - Direct auth.uid() comparisons for user access
  
  3. Security
    - Users can only access their own data
    - Admins can access all data via separate policies
    - No recursive policy evaluation
*/

-- Create function to safely check admin status
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM profiles WHERE id = auth.uid() LIMIT 1),
    false
  );
$$;

-- PROFILES TABLE POLICIES
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- DOCUMENTS TABLE POLICIES
CREATE POLICY "Users can view own documents"
  ON documents FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all documents"
  ON documents FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Users can insert own documents"
  ON documents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents"
  ON documents FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
  ON documents FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- SUPPORT REQUESTS TABLE POLICIES
CREATE POLICY "Users can view own requests"
  ON support_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all support requests"
  ON support_requests FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Users can insert own requests"
  ON support_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own requests"
  ON support_requests FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update all support requests"
  ON support_requests FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- AGREEMENT ACCEPTANCES TABLE POLICIES
CREATE POLICY "Users can view own acceptances"
  ON agreement_acceptances FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all agreement acceptances"
  ON agreement_acceptances FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Users can insert own acceptances"
  ON agreement_acceptances FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- SERVICE PRICING TABLE POLICIES
CREATE POLICY "Anyone can view active pricing"
  ON service_pricing FOR SELECT
  TO authenticated
  USING (active = true);
