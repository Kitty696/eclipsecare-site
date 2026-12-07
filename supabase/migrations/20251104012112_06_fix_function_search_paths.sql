/*
  # Fix Function Search Paths
  
  Sets explicit search_path on all functions to prevent security vulnerabilities.
  Using 'public, pg_temp' ensures functions use correct schema and temp objects safely.
*/

ALTER FUNCTION public.update_updated_at_column() 
  SET search_path = public, pg_temp;

ALTER FUNCTION public.update_session_last_seen() 
  SET search_path = public, pg_temp;

ALTER FUNCTION public.update_session_event_count() 
  SET search_path = public, pg_temp;

ALTER FUNCTION public.get_top_pages(timestamp with time zone) 
  SET search_path = public, pg_temp;

ALTER FUNCTION public.get_top_events(timestamp with time zone) 
  SET search_path = public, pg_temp;

ALTER FUNCTION public.get_device_breakdown(timestamp with time zone) 
  SET search_path = public, pg_temp;

ALTER FUNCTION public.get_browser_breakdown(timestamp with time zone) 
  SET search_path = public, pg_temp;
