/*
  # Add Missing Foreign Key Index
  
  Adds index on chatbot_conversations.participant_id foreign key for optimal query performance.
*/

CREATE INDEX IF NOT EXISTS idx_chatbot_conversations_participant_id 
  ON public.chatbot_conversations(participant_id);
