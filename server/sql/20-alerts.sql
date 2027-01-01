-- Queues an email alert to support@eclipsecare.com.au when something new arrives.
-- Only the type, the supports picked and the preferred way to be contacted are queued.
-- Names, contact details and messages stay out of it. Safe to run more than once.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS private.alerts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  details jsonb NOT NULL,
  tries int NOT NULL DEFAULT 0,
  next_try timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT USAGE ON SCHEMA private TO alert_sender;
GRANT SELECT, UPDATE, DELETE ON private.alerts TO alert_sender;

CREATE OR REPLACE FUNCTION public.queue_enquiry_alert() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  -- An alert that fails must never stop the enquiry from being saved.
  BEGIN
    IF TG_TABLE_NAME = 'enquiries' THEN
      INSERT INTO private.alerts (details) VALUES (jsonb_build_object(
        'kind', NEW.kind, 'services', NEW.services, 'preferred_contact', NEW.preferred_contact));
    ELSE
      INSERT INTO private.alerts (details) VALUES (jsonb_build_object('kind', 'portal'));
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'enquiry alert not queued: %', SQLSTATE;
  END;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.queue_enquiry_alert() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS queue_enquiry_alert ON public.enquiries;
CREATE TRIGGER queue_enquiry_alert AFTER INSERT ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.queue_enquiry_alert();
DROP TRIGGER IF EXISTS queue_enquiry_alert ON public.support_requests;
CREATE TRIGGER queue_enquiry_alert AFTER INSERT ON public.support_requests
  FOR EACH ROW EXECUTE FUNCTION public.queue_enquiry_alert();
