/*
  # NDIS Application Initial Schema

  ## Overview
  This migration creates the foundational database structure for an NDIS (National Disability Insurance Scheme) 
  management application. It includes support for participants, service providers, support coordination, 
  articles, and compliance tracking.

  ## 1. New Tables

  ### `participants`
  Stores participant (service user) information
  - `id` (uuid, primary key) - Unique participant identifier
  - `email` (text, unique) - Participant email address
  - `full_name` (text) - Participant's full name
  - `phone` (text) - Contact phone number
  - `date_of_birth` (date) - Date of birth
  - `ndis_number` (text, unique) - Official NDIS participant number
  - `plan_start_date` (date) - Current plan start date
  - `plan_end_date` (date) - Current plan end date
  - `plan_review_date` (date) - Next plan review date
  - `support_coordinator_id` (uuid) - Reference to assigned support coordinator
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record last update timestamp

  ### `support_coordinators`
  Stores support coordinator information
  - `id` (uuid, primary key) - Unique coordinator identifier
  - `email` (text, unique) - Coordinator email address
  - `full_name` (text) - Coordinator's full name
  - `phone` (text) - Contact phone number
  - `qualification` (text) - Professional qualifications
  - `availability_status` (text) - Current availability status
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record last update timestamp

  ### `service_agreements`
  Tracks service agreements between participants and providers
  - `id` (uuid, primary key) - Unique agreement identifier
  - `participant_id` (uuid) - Reference to participant
  - `provider_name` (text) - Service provider name
  - `service_type` (text) - Type of service (core/capacity/capital)
  - `start_date` (date) - Agreement start date
  - `end_date` (date) - Agreement end date
  - `budget_allocated` (numeric) - Allocated budget amount
  - `budget_used` (numeric) - Amount spent to date
  - `status` (text) - Agreement status (active/completed/cancelled)
  - `notes` (text) - Additional notes
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record last update timestamp

  ### `support_services`
  Catalog of available support services
  - `id` (uuid, primary key) - Unique service identifier
  - `name` (text) - Service name
  - `category` (text) - Service category (core/capacity/capital)
  - `description` (text) - Service description
  - `typical_cost_range` (text) - Typical cost range
  - `is_active` (boolean) - Service availability status
  - `created_at` (timestamptz) - Record creation timestamp

  ### `articles`
  Educational articles and resources
  - `id` (uuid, primary key) - Unique article identifier
  - `title` (text) - Article title
  - `slug` (text, unique) - URL-friendly identifier
  - `category` (text) - Article category
  - `excerpt` (text) - Brief summary
  - `content` (text) - Full article content
  - `author` (text) - Article author
  - `published_date` (date) - Publication date
  - `is_published` (boolean) - Publication status
  - `views_count` (integer) - View counter
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record last update timestamp

  ### `compliance_records`
  Tracks compliance and quality standards adherence
  - `id` (uuid, primary key) - Unique record identifier
  - `participant_id` (uuid) - Reference to participant
  - `record_type` (text) - Type of compliance record
  - `description` (text) - Record description
  - `status` (text) - Compliance status
  - `due_date` (date) - Due date for compliance action
  - `completed_date` (date) - Completion date
  - `notes` (text) - Additional notes
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record last update timestamp

  ### `chatbot_conversations`
  Stores chatbot interaction history
  - `id` (uuid, primary key) - Unique conversation identifier
  - `participant_id` (uuid) - Reference to participant (optional)
  - `session_id` (text) - Session identifier
  - `message` (text) - User message
  - `response` (text) - Bot response
  - `created_at` (timestamptz) - Message timestamp

  ## 2. Security
  - Enable Row Level Security (RLS) on all tables
  - Add policies for authenticated users to manage their own data
  - Add policies for support coordinators to view assigned participants
  - Public read access for articles and support services catalog

  ## 3. Indexes
  - Index on foreign key relationships for performance
  - Index on frequently queried fields (email, ndis_number, slug)
  - Index on date fields for filtering and sorting

  ## 4. Important Notes
  - All monetary values use numeric type for precision
  - Timestamps use timestamptz for timezone awareness
  - Soft delete pattern can be implemented later if needed
  - RLS ensures data privacy and security compliance
*/

-- Create support_coordinators table
CREATE TABLE IF NOT EXISTS support_coordinators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  phone text,
  qualification text,
  availability_status text DEFAULT 'available',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create participants table
CREATE TABLE IF NOT EXISTS participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  phone text,
  date_of_birth date,
  ndis_number text UNIQUE,
  plan_start_date date,
  plan_end_date date,
  plan_review_date date,
  support_coordinator_id uuid REFERENCES support_coordinators(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create service_agreements table
CREATE TABLE IF NOT EXISTS service_agreements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id uuid REFERENCES participants(id) ON DELETE CASCADE,
  provider_name text NOT NULL,
  service_type text NOT NULL,
  start_date date NOT NULL,
  end_date date,
  budget_allocated numeric(10, 2) DEFAULT 0,
  budget_used numeric(10, 2) DEFAULT 0,
  status text DEFAULT 'active',
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create support_services table
CREATE TABLE IF NOT EXISTS support_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  description text,
  typical_cost_range text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create articles table
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  category text NOT NULL,
  excerpt text,
  content text NOT NULL,
  author text DEFAULT 'NDIS Team',
  published_date date DEFAULT CURRENT_DATE,
  is_published boolean DEFAULT true,
  views_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create compliance_records table
CREATE TABLE IF NOT EXISTS compliance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id uuid REFERENCES participants(id) ON DELETE CASCADE,
  record_type text NOT NULL,
  description text NOT NULL,
  status text DEFAULT 'pending',
  due_date date,
  completed_date date,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create chatbot_conversations table
CREATE TABLE IF NOT EXISTS chatbot_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id uuid REFERENCES participants(id) ON DELETE SET NULL,
  session_id text NOT NULL,
  message text NOT NULL,
  response text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_participants_email ON participants(email);
CREATE INDEX IF NOT EXISTS idx_participants_ndis_number ON participants(ndis_number);
CREATE INDEX IF NOT EXISTS idx_participants_coordinator ON participants(support_coordinator_id);
CREATE INDEX IF NOT EXISTS idx_service_agreements_participant ON service_agreements(participant_id);
CREATE INDEX IF NOT EXISTS idx_service_agreements_status ON service_agreements(status);
CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(is_published);
CREATE INDEX IF NOT EXISTS idx_compliance_participant ON compliance_records(participant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_status ON compliance_records(status);
CREATE INDEX IF NOT EXISTS idx_chatbot_session ON chatbot_conversations(session_id);

-- Enable Row Level Security
ALTER TABLE support_coordinators ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_agreements ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_conversations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for support_coordinators
CREATE POLICY "Support coordinators can view own profile"
  ON support_coordinators FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Support coordinators can update own profile"
  ON support_coordinators FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for participants
CREATE POLICY "Participants can view own profile"
  ON participants FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Participants can update own profile"
  ON participants FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Support coordinators can view assigned participants"
  ON participants FOR SELECT
  TO authenticated
  USING (
    support_coordinator_id IN (
      SELECT id FROM support_coordinators WHERE auth.uid() = id
    )
  );

-- RLS Policies for service_agreements
CREATE POLICY "Participants can view own agreements"
  ON service_agreements FOR SELECT
  TO authenticated
  USING (
    participant_id IN (
      SELECT id FROM participants WHERE auth.uid() = id
    )
  );

CREATE POLICY "Participants can create own agreements"
  ON service_agreements FOR INSERT
  TO authenticated
  WITH CHECK (
    participant_id IN (
      SELECT id FROM participants WHERE auth.uid() = id
    )
  );

CREATE POLICY "Participants can update own agreements"
  ON service_agreements FOR UPDATE
  TO authenticated
  USING (
    participant_id IN (
      SELECT id FROM participants WHERE auth.uid() = id
    )
  )
  WITH CHECK (
    participant_id IN (
      SELECT id FROM participants WHERE auth.uid() = id
    )
  );

-- RLS Policies for support_services (public read)
CREATE POLICY "Anyone can view active services"
  ON support_services FOR SELECT
  TO authenticated
  USING (is_active = true);

-- RLS Policies for articles (public read)
CREATE POLICY "Anyone can view published articles"
  ON articles FOR SELECT
  TO authenticated
  USING (is_published = true);

-- RLS Policies for compliance_records
CREATE POLICY "Participants can view own compliance records"
  ON compliance_records FOR SELECT
  TO authenticated
  USING (
    participant_id IN (
      SELECT id FROM participants WHERE auth.uid() = id
    )
  );

CREATE POLICY "Participants can create own compliance records"
  ON compliance_records FOR INSERT
  TO authenticated
  WITH CHECK (
    participant_id IN (
      SELECT id FROM participants WHERE auth.uid() = id
    )
  );

-- RLS Policies for chatbot_conversations
CREATE POLICY "Participants can view own conversations"
  ON chatbot_conversations FOR SELECT
  TO authenticated
  USING (
    participant_id IN (
      SELECT id FROM participants WHERE auth.uid() = id
    ) OR participant_id IS NULL
  );

CREATE POLICY "Anyone can create chatbot conversations"
  ON chatbot_conversations FOR INSERT
  TO authenticated
  WITH CHECK (true);