/*
  # Add Agreement Acceptances and Service Pricing

  1. New Tables
    - `agreement_acceptances`
      - User agreement acceptance tracking (terms, privacy policy, etc.)
    
    - `service_pricing`
      - NDIS service pricing information visible to all users

  2. Security
    - RLS enabled on all tables
    - Users can view their own acceptances
    - All authenticated users can view pricing
*/

-- Create agreement_acceptances table for tracking user acceptances
CREATE TABLE IF NOT EXISTS agreement_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  agreement_type text NOT NULL,
  version text NOT NULL DEFAULT '1.0',
  accepted_at timestamptz DEFAULT now(),
  ip_address text,
  CONSTRAINT valid_acceptance_type CHECK (agreement_type IN ('terms_of_service', 'privacy_policy', 'code_of_conduct', 'service_agreement'))
);

ALTER TABLE agreement_acceptances ENABLE ROW LEVEL SECURITY;

-- Agreement acceptances policies
CREATE POLICY "Users can view own acceptances"
  ON agreement_acceptances FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own acceptances"
  ON agreement_acceptances FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create service_pricing table
CREATE TABLE IF NOT EXISTS service_pricing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  price_per_hour numeric(10, 2),
  price_fixed numeric(10, 2),
  ndis_item_number text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT valid_pricing_category CHECK (category IN ('core', 'capacity_building', 'capital', 'support_coordination'))
);

ALTER TABLE service_pricing ENABLE ROW LEVEL SECURITY;

-- Service pricing policies - all authenticated users can view active pricing
CREATE POLICY "Authenticated users can view active pricing"
  ON service_pricing FOR SELECT
  TO authenticated
  USING (active = true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_agreement_acceptances_user_id ON agreement_acceptances(user_id);
CREATE INDEX IF NOT EXISTS idx_agreement_acceptances_type ON agreement_acceptances(agreement_type);
CREATE INDEX IF NOT EXISTS idx_service_pricing_category ON service_pricing(category);
CREATE INDEX IF NOT EXISTS idx_service_pricing_active ON service_pricing(active);

-- Add trigger for service_pricing updated_at
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_service_pricing_updated_at'
  ) THEN
    CREATE TRIGGER update_service_pricing_updated_at
      BEFORE UPDATE ON service_pricing
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Insert sample pricing data
INSERT INTO service_pricing (service_name, category, description, price_per_hour, ndis_item_number, active) VALUES
  ('Assistance with Daily Personal Activities', 'core', 'Help with showering, dressing, grooming, and personal care', 64.44, '01_011_0107_1_1', true),
  ('Assistance with Social & Community Participation', 'core', 'Support to engage in community activities and social events', 64.44, '04_104_0136_6_1', true),
  ('Community Nursing Care', 'core', 'Registered nursing support for medication and health management', 135.00, '01_014_0120_1_1', true),
  ('Household Tasks', 'core', 'Assistance with cleaning, cooking, and household maintenance', 64.44, '01_012_0107_1_1', true),
  ('Support Coordination', 'capacity_building', 'Help to understand and use your NDIS plan effectively', 94.43, '07_001_0106_8_3', true),
  ('Specialist Support Coordination', 'capacity_building', 'Higher level coordination for complex support needs', 127.64, '07_002_0106_8_3', true),
  ('Occupational Therapy Assessment', 'capacity_building', 'Professional OT assessment for equipment and skill development', 193.99, '15_037_0128_8_3', true),
  ('Physiotherapy', 'capacity_building', 'Physical therapy for mobility and pain management', 193.99, '15_038_0128_8_3', true),
  ('Speech Pathology', 'capacity_building', 'Communication and swallowing therapy', 193.99, '15_039_0128_8_3', true),
  ('Psychology Services', 'capacity_building', 'Mental health support and therapy', 214.41, '15_055_0128_8_3', true),
  ('Dietetics Services', 'capacity_building', 'Nutritional assessment and meal planning', 193.99, '15_056_0128_8_3', true),
  ('Assistive Technology Low Cost', 'capital', 'Equipment and technology under $1,500', NULL, '03_092_0117_1_1', true),
  ('Home Modifications', 'capital', 'Modifications to make your home more accessible', NULL, '03_093_0117_1_1', true),
  ('Vehicle Modifications', 'capital', 'Modifications to vehicles for accessibility', NULL, '03_094_0117_1_1', true)
ON CONFLICT DO NOTHING;
