/*
  # Analytics and Cookie Consent Schema

  ## Overview
  This migration creates a comprehensive, privacy-compliant analytics system with cookie consent management.

  ## New Tables

  ### 1. `cookie_consents`
  Stores user cookie consent preferences
  - `id` (uuid, primary key)
  - `user_id` (uuid, nullable) - Links to auth.users if logged in
  - `session_id` (text) - Unique session identifier for anonymous users
  - `necessary_cookies` (boolean) - Always true, required for site function
  - `analytics_cookies` (boolean) - User preference for analytics
  - `marketing_cookies` (boolean) - User preference for marketing
  - `preferences_cookies` (boolean) - User preference for storing preferences
  - `ip_address` (text, nullable) - For audit purposes
  - `user_agent` (text, nullable) - Browser information
  - `consent_date` (timestamptz) - When consent was given
  - `updated_at` (timestamptz) - Last update to preferences

  ### 2. `analytics_page_views`
  Tracks page views with user consent
  - `id` (uuid, primary key)
  - `user_id` (uuid, nullable) - Logged in user
  - `session_id` (text) - Session identifier
  - `page_path` (text) - URL path viewed
  - `page_title` (text, nullable) - Page title
  - `referrer` (text, nullable) - Where user came from
  - `device_type` (text) - mobile/tablet/desktop
  - `browser` (text, nullable) - Browser name
  - `duration_seconds` (integer, nullable) - Time spent on page
  - `created_at` (timestamptz) - Timestamp of page view

  ### 3. `analytics_events`
  Tracks custom events (clicks, form submissions, etc.)
  - `id` (uuid, primary key)
  - `user_id` (uuid, nullable)
  - `session_id` (text)
  - `event_type` (text) - Type of event (click, form_submit, download, etc.)
  - `event_category` (text) - Category grouping
  - `event_label` (text, nullable) - Event label
  - `event_value` (text, nullable) - Additional data (JSON)
  - `page_path` (text) - Where event occurred
  - `created_at` (timestamptz)

  ### 4. `analytics_sessions`
  Aggregated session data
  - `id` (uuid, primary key)
  - `session_id` (text, unique)
  - `user_id` (uuid, nullable)
  - `first_seen` (timestamptz) - Session start
  - `last_seen` (timestamptz) - Session end
  - `page_count` (integer) - Number of pages viewed
  - `event_count` (integer) - Number of events triggered
  - `entry_page` (text) - First page visited
  - `exit_page` (text, nullable) - Last page visited
  - `referrer` (text, nullable) - Traffic source
  - `device_type` (text)
  - `browser` (text, nullable)

  ## Security
  - RLS enabled on all tables
  - Authenticated users can read their own data
  - Admin users can read all analytics (via profiles.is_admin)
  - System can insert analytics data
  - Public can insert consent preferences
  - Users can update their own consent preferences

  ## Indexes
  - Optimized for querying by user_id, session_id, and date ranges
  - Performance indexes on frequently queried columns
*/

-- Create cookie_consents table
CREATE TABLE IF NOT EXISTS cookie_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  necessary_cookies boolean DEFAULT true NOT NULL,
  analytics_cookies boolean DEFAULT false NOT NULL,
  marketing_cookies boolean DEFAULT false NOT NULL,
  preferences_cookies boolean DEFAULT false NOT NULL,
  ip_address text,
  user_agent text,
  consent_date timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_cookie_consents_user_id ON cookie_consents(user_id);
CREATE INDEX IF NOT EXISTS idx_cookie_consents_session_id ON cookie_consents(session_id);

-- Create analytics_page_views table
CREATE TABLE IF NOT EXISTS analytics_page_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id text NOT NULL,
  page_path text NOT NULL,
  page_title text,
  referrer text,
  device_type text NOT NULL,
  browser text,
  duration_seconds integer,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for analytics queries
CREATE INDEX IF NOT EXISTS idx_page_views_user_id ON analytics_page_views(user_id);
CREATE INDEX IF NOT EXISTS idx_page_views_session_id ON analytics_page_views(session_id);
CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON analytics_page_views(created_at);
CREATE INDEX IF NOT EXISTS idx_page_views_page_path ON analytics_page_views(page_path);

-- Create analytics_events table
CREATE TABLE IF NOT EXISTS analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id text NOT NULL,
  event_type text NOT NULL,
  event_category text NOT NULL,
  event_label text,
  event_value text,
  page_path text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for event queries
CREATE INDEX IF NOT EXISTS idx_events_user_id ON analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_events_session_id ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_events_created_at ON analytics_events(created_at);
CREATE INDEX IF NOT EXISTS idx_events_type ON analytics_events(event_type);

-- Create analytics_sessions table
CREATE TABLE IF NOT EXISTS analytics_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text UNIQUE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  first_seen timestamptz DEFAULT now() NOT NULL,
  last_seen timestamptz DEFAULT now() NOT NULL,
  page_count integer DEFAULT 0 NOT NULL,
  event_count integer DEFAULT 0 NOT NULL,
  entry_page text,
  exit_page text,
  referrer text,
  device_type text,
  browser text
);

-- Create indexes for session queries
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON analytics_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_session_id ON analytics_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_sessions_first_seen ON analytics_sessions(first_seen);

-- Enable Row Level Security
ALTER TABLE cookie_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_page_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for cookie_consents
CREATE POLICY "Anyone can insert cookie consent"
  ON cookie_consents FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Users can view own consent"
  ON cookie_consents FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own consent"
  ON cookie_consents FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all consents"
  ON cookie_consents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- RLS Policies for analytics_page_views
CREATE POLICY "System can insert page views"
  ON analytics_page_views FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Users can view own page views"
  ON analytics_page_views FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all page views"
  ON analytics_page_views FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- RLS Policies for analytics_events
CREATE POLICY "System can insert events"
  ON analytics_events FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Users can view own events"
  ON analytics_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all events"
  ON analytics_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- RLS Policies for analytics_sessions
CREATE POLICY "System can insert sessions"
  ON analytics_sessions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "System can update sessions"
  ON analytics_sessions FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can view own sessions"
  ON analytics_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all sessions"
  ON analytics_sessions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Create function to update session last_seen
CREATE OR REPLACE FUNCTION update_session_last_seen()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE analytics_sessions
  SET last_seen = NEW.created_at,
      page_count = page_count + 1,
      exit_page = NEW.page_path
  WHERE session_id = NEW.session_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-update sessions
DROP TRIGGER IF EXISTS update_session_on_page_view ON analytics_page_views;
CREATE TRIGGER update_session_on_page_view
  AFTER INSERT ON analytics_page_views
  FOR EACH ROW
  EXECUTE FUNCTION update_session_last_seen();

-- Create function to update event count
CREATE OR REPLACE FUNCTION update_session_event_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE analytics_sessions
  SET event_count = event_count + 1,
      last_seen = NEW.created_at
  WHERE session_id = NEW.session_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-update event counts
DROP TRIGGER IF EXISTS update_session_on_event ON analytics_events;
CREATE TRIGGER update_session_on_event
  AFTER INSERT ON analytics_events
  FOR EACH ROW
  EXECUTE FUNCTION update_session_event_count();