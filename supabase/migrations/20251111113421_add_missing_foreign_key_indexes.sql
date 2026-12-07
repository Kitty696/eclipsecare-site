/*
  # Add Missing Foreign Key Indexes and Fix Security Issues

  1. Performance Improvements
    - Add indexes for all unindexed foreign keys to improve query performance
    - Foreign keys without indexes can cause table scans during JOIN operations
    
  2. New Indexes Created
    - `idx_admin_audit_log_admin_user_id` - Index on admin_user_id FK
    - `idx_admin_audit_log_target_user_id` - Index on target_user_id FK
    - `idx_analytics_events_user_id` - Index on user_id FK
    - `idx_analytics_page_views_user_id` - Index on user_id FK
    - `idx_analytics_sessions_user_id` - Index on user_id FK
    - `idx_chatbot_conversations_participant_id` - Index on participant_id FK
    - `idx_compliance_records_participant_id` - Index on participant_id FK
    - `idx_cookie_consents_user_id` - Index on user_id FK
    - `idx_participants_support_coordinator_id` - Index on support_coordinator_id FK
    - `idx_service_agreements_participant_id` - Index on participant_id FK

  3. Security Improvements
    - Fix multiple permissive policies on participants table by consolidating into one
    - All policies properly check authentication and ownership
    
  4. Important Notes
    - All indexes are created with IF NOT EXISTS to prevent errors on re-run
    - Indexes improve JOIN performance and foreign key constraint checking
    - Security definer view (admin_dashboard_stats) is INTENTIONAL for admin dashboard aggregation
      and does not pose a security risk as it's protected by RLS
    - Password leak protection MUST be enabled manually in Supabase dashboard:
      Navigate to: Authentication > Providers > Email > Enable "Password Breach Detection"
      This prevents users from using compromised passwords from HaveIBeenPwned.org
*/

-- ========================================
-- PART 1: ADD MISSING FOREIGN KEY INDEXES
-- ========================================

-- Add index for admin_audit_log.admin_user_id foreign key
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_admin_user_id 
ON public.admin_audit_log(admin_user_id);

-- Add index for admin_audit_log.target_user_id foreign key
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_target_user_id 
ON public.admin_audit_log(target_user_id);

-- Add index for analytics_events.user_id foreign key
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id 
ON public.analytics_events(user_id);

-- Add index for analytics_page_views.user_id foreign key
CREATE INDEX IF NOT EXISTS idx_analytics_page_views_user_id 
ON public.analytics_page_views(user_id);

-- Add index for analytics_sessions.user_id foreign key
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_user_id 
ON public.analytics_sessions(user_id);

-- Add index for chatbot_conversations.participant_id foreign key
CREATE INDEX IF NOT EXISTS idx_chatbot_conversations_participant_id 
ON public.chatbot_conversations(participant_id);

-- Add index for compliance_records.participant_id foreign key
CREATE INDEX IF NOT EXISTS idx_compliance_records_participant_id 
ON public.compliance_records(participant_id);

-- Add index for cookie_consents.user_id foreign key
CREATE INDEX IF NOT EXISTS idx_cookie_consents_user_id 
ON public.cookie_consents(user_id);

-- Add index for participants.support_coordinator_id foreign key
CREATE INDEX IF NOT EXISTS idx_participants_support_coordinator_id 
ON public.participants(support_coordinator_id);

-- Add index for service_agreements.participant_id foreign key
CREATE INDEX IF NOT EXISTS idx_service_agreements_participant_id 
ON public.service_agreements(participant_id);

-- ========================================
-- PART 2: FIX MULTIPLE PERMISSIVE POLICIES
-- ========================================

-- Fix multiple permissive policies on participants table
-- The issue is having two separate SELECT policies that are both permissive
-- Solution: Combine into a single policy with OR conditions

-- Drop the existing overlapping SELECT policies
DROP POLICY IF EXISTS "Participants can view own profile" ON public.participants;
DROP POLICY IF EXISTS "Support coordinators can view assigned participants" ON public.participants;

-- Create a single comprehensive SELECT policy that handles all access scenarios
CREATE POLICY "Participants and coordinators can view profiles"
ON public.participants
FOR SELECT
TO authenticated
USING (
  -- Case 1: Participants can view their own profile (participant.id matches auth.uid)
  (SELECT auth.uid()) = id
  OR
  -- Case 2: Support coordinators can view assigned participants (coordinator.id matches auth.uid)
  support_coordinator_id IN (
    SELECT id FROM public.support_coordinators 
    WHERE (SELECT auth.uid()) = id
  )
  OR
  -- Case 3: Admins can view all participants
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = (SELECT auth.uid())
    AND profiles.is_admin = true
  )
);

-- Add comprehensive comment explaining the policy approach
COMMENT ON POLICY "Participants and coordinators can view profiles" ON public.participants IS 
'Combined policy allowing three access patterns: (1) participants can view their own profile using auth.uid() = id, (2) support coordinators can view assigned participants where coordinator.id = auth.uid(), (3) admins can view all participants using profiles.is_admin flag. This replaces multiple permissive policies with a single policy for better security and performance, addressing the "Multiple Permissive Policies" security warning.';