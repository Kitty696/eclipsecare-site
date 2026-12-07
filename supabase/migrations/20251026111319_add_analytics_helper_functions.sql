/*
  # Add Analytics Helper Functions

  ## Overview
  Creates SQL functions to aggregate and query analytics data efficiently for the admin dashboard.

  ## New Functions

  ### 1. `get_top_pages`
  Returns the most visited pages within a date range
  - Parameters: start_date (timestamptz)
  - Returns: page_path, count

  ### 2. `get_top_events`
  Returns the most triggered events within a date range
  - Parameters: start_date (timestamptz)
  - Returns: event_type, event_category, count

  ### 3. `get_device_breakdown`
  Returns session counts by device type
  - Parameters: start_date (timestamptz)
  - Returns: device_type, count

  ### 4. `get_browser_breakdown`
  Returns session counts by browser
  - Parameters: start_date (timestamptz)
  - Returns: browser, count

  ## Security
  - All functions use SECURITY DEFINER to allow admins to query aggregate data
  - No user-specific data is exposed in aggregated results
*/

-- Function to get top pages
CREATE OR REPLACE FUNCTION get_top_pages(start_date timestamptz)
RETURNS TABLE (page_path text, count bigint) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    analytics_page_views.page_path,
    COUNT(*) as count
  FROM analytics_page_views
  WHERE analytics_page_views.created_at >= start_date
  GROUP BY analytics_page_views.page_path
  ORDER BY count DESC
  LIMIT 20;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get top events
CREATE OR REPLACE FUNCTION get_top_events(start_date timestamptz)
RETURNS TABLE (event_type text, event_category text, count bigint) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    analytics_events.event_type,
    analytics_events.event_category,
    COUNT(*) as count
  FROM analytics_events
  WHERE analytics_events.created_at >= start_date
  GROUP BY analytics_events.event_type, analytics_events.event_category
  ORDER BY count DESC
  LIMIT 20;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get device breakdown
CREATE OR REPLACE FUNCTION get_device_breakdown(start_date timestamptz)
RETURNS TABLE (device_type text, count bigint) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    analytics_sessions.device_type,
    COUNT(*) as count
  FROM analytics_sessions
  WHERE analytics_sessions.first_seen >= start_date
  GROUP BY analytics_sessions.device_type
  ORDER BY count DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get browser breakdown
CREATE OR REPLACE FUNCTION get_browser_breakdown(start_date timestamptz)
RETURNS TABLE (browser text, count bigint) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    analytics_sessions.browser,
    COUNT(*) as count
  FROM analytics_sessions
  WHERE analytics_sessions.first_seen >= start_date
    AND analytics_sessions.browser IS NOT NULL
  GROUP BY analytics_sessions.browser
  ORDER BY count DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;