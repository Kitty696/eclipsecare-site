-- Emails support@eclipsecare.com.au when something new arrives from the website or the portal.
--
-- When a row is added, the database tells an n8n workflow, "Eclipsecare - Website enquiry alerts",
-- which sends the email. Only the type, the supports picked and the preferred way to be contacted
-- leave the database. Names, contact details and messages stay here and are read in the admin area.
--
-- The workflow's web address is private, so it is not in this file. It is kept in the Supabase
-- Vault under the name enquiry_alert_url. Without it no alert is sent and enquiries still save.
-- To set it, run this in the SQL Editor with the address from n8n:
--   SELECT vault.create_secret('<address>', 'enquiry_alert_url');
--
-- Safe to run more than once.

CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE OR REPLACE FUNCTION public.send_enquiry_alert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  alert_url text;
  details jsonb;
BEGIN
  -- An alert that fails must never stop the enquiry from being saved.
  BEGIN
    SELECT decrypted_secret INTO alert_url
      FROM vault.decrypted_secrets WHERE name = 'enquiry_alert_url' LIMIT 1;

    IF alert_url IS NOT NULL THEN
      IF TG_TABLE_NAME = 'enquiries' THEN
        details := jsonb_build_object(
          'kind', NEW.kind, 'services', NEW.services, 'preferred_contact', NEW.preferred_contact);
      ELSE
        details := jsonb_build_object('kind', 'portal');
      END IF;
      PERFORM net.http_post(url := alert_url, body := details, timeout_milliseconds := 15000);
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'enquiry alert not sent: %', SQLSTATE;
  END;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.send_enquiry_alert() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS send_enquiry_alert ON public.enquiries;
CREATE TRIGGER send_enquiry_alert
  AFTER INSERT ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.send_enquiry_alert();

DROP TRIGGER IF EXISTS send_enquiry_alert ON public.support_requests;
CREATE TRIGGER send_enquiry_alert
  AFTER INSERT ON public.support_requests
  FOR EACH ROW EXECUTE FUNCTION public.send_enquiry_alert();
