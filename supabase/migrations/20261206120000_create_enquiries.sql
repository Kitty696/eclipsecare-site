/*
  # Website enquiries, referrals and feedback

  Stores messages sent through the forms on the public website
  (contact page, referral page, service pages and the feedback form).

  1. New table
    - `enquiries`: one row per message.

  2. Security
    - Row Level Security is on.
    - Anyone (including visitors who are not signed in) can add a row.
    - Only admins can read or update rows. Nobody can delete through the API.
*/

CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL DEFAULT 'enquiry' CHECK (kind IN ('enquiry', 'referral', 'feedback')),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'done')),
  role text,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
  organisation text CHECK (organisation IS NULL OR char_length(organisation) <= 200),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 40),
  email text CHECK (email IS NULL OR char_length(email) <= 320),
  preferred_contact text,
  participant_name text CHECK (participant_name IS NULL OR char_length(participant_name) <= 200),
  consent_confirmed boolean,
  area text CHECK (area IS NULL OR char_length(area) <= 200),
  supporter text CHECK (supporter IS NULL OR char_length(supporter) <= 300),
  services text[] NOT NULL DEFAULT '{}',
  message text CHECK (message IS NULL OR char_length(message) <= 5000),
  page text
);

CREATE INDEX IF NOT EXISTS enquiries_created_at_idx ON public.enquiries (created_at DESC);

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can send an enquiry" ON public.enquiries;
CREATE POLICY "Anyone can send an enquiry"
  ON public.enquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'new');

DROP POLICY IF EXISTS "Admins can view enquiries" ON public.enquiries;
CREATE POLICY "Admins can view enquiries"
  ON public.enquiries FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.is_admin = true
    )
  );

DROP POLICY IF EXISTS "Admins can update enquiries" ON public.enquiries;
CREATE POLICY "Admins can update enquiries"
  ON public.enquiries FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = (select auth.uid())
      AND profiles.is_admin = true
    )
  );
