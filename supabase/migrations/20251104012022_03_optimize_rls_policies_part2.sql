/*
  # Optimize RLS Policies - Part 2: Service Agreements, Compliance, Chatbot
  
  Wraps auth.uid() calls with (select auth.uid()) to prevent re-evaluation for each row.
*/

-- SERVICE_AGREEMENTS TABLE
DROP POLICY IF EXISTS "Participants can view own agreements" ON public.service_agreements;
CREATE POLICY "Participants can view own agreements" 
  ON public.service_agreements FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.participants 
      WHERE participants.id = (select auth.uid()) 
      AND participants.id = service_agreements.participant_id
    )
  );

DROP POLICY IF EXISTS "Participants can create own agreements" ON public.service_agreements;
CREATE POLICY "Participants can create own agreements" 
  ON public.service_agreements FOR INSERT 
  TO authenticated 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.participants 
      WHERE participants.id = (select auth.uid()) 
      AND participants.id = service_agreements.participant_id
    )
  );

DROP POLICY IF EXISTS "Participants can update own agreements" ON public.service_agreements;
CREATE POLICY "Participants can update own agreements" 
  ON public.service_agreements FOR UPDATE 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.participants 
      WHERE participants.id = (select auth.uid()) 
      AND participants.id = service_agreements.participant_id
    )
  ) 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.participants 
      WHERE participants.id = (select auth.uid()) 
      AND participants.id = service_agreements.participant_id
    )
  );

-- COMPLIANCE_RECORDS TABLE
DROP POLICY IF EXISTS "Participants can view own compliance records" ON public.compliance_records;
CREATE POLICY "Participants can view own compliance records" 
  ON public.compliance_records FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.participants 
      WHERE participants.id = (select auth.uid()) 
      AND participants.id = compliance_records.participant_id
    )
  );

DROP POLICY IF EXISTS "Participants can create own compliance records" ON public.compliance_records;
CREATE POLICY "Participants can create own compliance records" 
  ON public.compliance_records FOR INSERT 
  TO authenticated 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.participants 
      WHERE participants.id = (select auth.uid()) 
      AND participants.id = compliance_records.participant_id
    )
  );

-- CHATBOT_CONVERSATIONS TABLE
DROP POLICY IF EXISTS "Participants can view own conversations" ON public.chatbot_conversations;
CREATE POLICY "Participants can view own conversations" 
  ON public.chatbot_conversations FOR SELECT 
  TO authenticated 
  USING (
    participant_id IN (
      SELECT participants.id 
      FROM public.participants 
      WHERE participants.id = (select auth.uid())
    ) OR participant_id IS NULL
  );
