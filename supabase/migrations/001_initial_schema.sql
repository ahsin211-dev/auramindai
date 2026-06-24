-- AuraMind AI Wellness Companion — Supabase Schema
-- Run via Supabase SQL editor or CLI migration

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Custom types
CREATE TYPE age_range AS ENUM ('18-24', '25-34', '35-44', '45-54', '55-64', '65+');
CREATE TYPE wellness_goal AS ENUM (
  'reduce_stress', 'improve_sleep', 'build_habits',
  'emotional_balance', 'spiritual_growth', 'self_compassion'
);
CREATE TYPE preferred_tone AS ENUM ('warm', 'calm', 'encouraging', 'gentle', 'direct');
CREATE TYPE spiritual_preference AS ENUM (
  'none', 'christian', 'jewish', 'muslim', 'hindu',
  'buddhist', 'interfaith', 'general_spiritual'
);
CREATE TYPE mood_level AS ENUM ('1', '2', '3', '4', '5');
CREATE TYPE checkin_source AS ENUM ('manual', 'camera', 'ai_inferred');
CREATE TYPE message_category AS ENUM (
  'morning', 'evening', 'mood_low', 'mood_high', 'stress', 'energy', 'general'
);
CREATE TYPE content_type AS ENUM ('scripture', 'prayer', 'quote', 'reflection');
CREATE TYPE safety_trigger AS ENUM (
  'self_harm', 'crisis', 'medical_emergency', 'abuse', 'severe_distress'
);
CREATE TYPE safety_source AS ENUM ('chat', 'checkin', 'journal');
CREATE TYPE sensor_event_type AS ENUM (
  'motion', 'app_open', 'push', 'external_pir', 'external_camera'
);
CREATE TYPE schedule_type AS ENUM ('morning', 'evening', 'checkin_reminder', 'custom');
CREATE TYPE memory_source AS ENUM ('conversation', 'checkin', 'onboarding');

-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  age_range age_range,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User preferences
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  wellness_goals wellness_goal[] NOT NULL DEFAULT '{}',
  preferred_tone preferred_tone NOT NULL DEFAULT 'warm',
  spiritual_preference spiritual_preference NOT NULL DEFAULT 'none',
  astrology_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  spiritual_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  camera_consent BOOLEAN NOT NULL DEFAULT FALSE,
  ai_memory_consent BOOLEAN NOT NULL DEFAULT FALSE,
  push_notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  greeting_on_open BOOLEAN NOT NULL DEFAULT TRUE,
  motion_greeting_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  privacy_share_analytics BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Astrology profiles
CREATE TABLE astrology_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  birth_date DATE NOT NULL,
  birth_time TIME,
  birth_city TEXT NOT NULL,
  birth_timezone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Mood check-ins
CREATE TABLE mood_checkins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mood_level SMALLINT NOT NULL CHECK (mood_level BETWEEN 1 AND 5),
  energy_level SMALLINT NOT NULL CHECK (energy_level BETWEEN 0 AND 100),
  stress_level SMALLINT NOT NULL CHECK (stress_level BETWEEN 0 AND 100),
  journal_note TEXT,
  source checkin_source NOT NULL DEFAULT 'manual',
  ai_confidence REAL CHECK (ai_confidence IS NULL OR (ai_confidence >= 0 AND ai_confidence <= 1)),
  user_corrected BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_mood_checkins_user_created ON mood_checkins(user_id, created_at DESC);

-- Camera scan sessions (MVP placeholder — stores estimates, never claims certainty)
CREATE TABLE camera_scan_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  estimated_mood SMALLINT CHECK (estimated_mood IS NULL OR estimated_mood BETWEEN 1 AND 5),
  estimated_energy SMALLINT CHECK (estimated_energy IS NULL OR estimated_energy BETWEEN 0 AND 100),
  confidence_score REAL NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
  user_confirmed BOOLEAN,
  user_correction SMALLINT CHECK (user_correction IS NULL OR user_correction BETWEEN 1 AND 5),
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Conversation sessions
CREATE TABLE conversation_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT,
  mood_context JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Conversation messages
CREATE TABLE conversation_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES conversation_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  safety_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_conversation_messages_session ON conversation_messages(session_id, created_at);

-- Uplifting messages (admin-managed + AI flag)
CREATE TABLE uplifting_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT,
  body TEXT NOT NULL,
  category message_category NOT NULL DEFAULT 'general',
  tags TEXT[] NOT NULL DEFAULT '{}',
  mood_min SMALLINT CHECK (mood_min IS NULL OR mood_min BETWEEN 1 AND 5),
  mood_max SMALLINT CHECK (mood_max IS NULL OR mood_max BETWEEN 1 AND 5),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_ai_generated BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Spiritual content library
CREATE TABLE spiritual_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tradition spiritual_preference NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  content_type content_type NOT NULL DEFAULT 'reflection',
  tags TEXT[] NOT NULL DEFAULT '{}',
  mood_tags TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Daily astrology readings (per user, per day)
CREATE TABLE daily_astrology_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  sun_sign TEXT,
  reflection TEXT NOT NULL,
  disclaimer TEXT NOT NULL DEFAULT 'For entertainment and reflection only.',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, reading_date)
);

-- User memories (only stored if ai_memory_consent = true)
CREATE TABLE user_memories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  memory_key TEXT NOT NULL,
  memory_value TEXT NOT NULL,
  source memory_source NOT NULL DEFAULT 'conversation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_memories_user ON user_memories(user_id);

-- Notification schedules
CREATE TABLE notification_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  schedule_type schedule_type NOT NULL,
  hour SMALLINT NOT NULL CHECK (hour BETWEEN 0 AND 23),
  minute SMALLINT NOT NULL CHECK (minute BETWEEN 0 AND 59),
  timezone TEXT NOT NULL DEFAULT 'UTC',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sensor events (supports future external hardware)
CREATE TABLE sensor_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  event_type sensor_event_type NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}',
  triggered_greeting BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safety events (crisis detection audit trail)
CREATE TABLE safety_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  trigger_type safety_trigger NOT NULL,
  source safety_source NOT NULL,
  message_excerpt TEXT,
  response_shown BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Audit logs (admin actions)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI prompt configuration (admin-managed)
CREATE TABLE ai_prompt_config (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prompt_key TEXT NOT NULL UNIQUE,
  prompt_text TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER user_preferences_updated_at BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER astrology_profiles_updated_at BEFORE UPDATE ON astrology_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER conversation_sessions_updated_at BEFORE UPDATE ON conversation_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, timezone)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'timezone', 'UTC'));
  INSERT INTO user_preferences (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY
-- Users can only access their own data; public content readable by auth users
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE astrology_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE mood_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE camera_scan_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_astrology_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE sensor_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE safety_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE uplifting_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE spiritual_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_prompt_config ENABLE ROW LEVEL SECURITY;

-- Helper: check admin role
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM profiles WHERE id = auth.uid()),
    FALSE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Profiles: own row only
CREATE POLICY profiles_select_own ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY profiles_update_own ON profiles FOR UPDATE USING (auth.uid() = id);

-- User preferences: own row only
CREATE POLICY user_preferences_select_own ON user_preferences FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY user_preferences_update_own ON user_preferences FOR UPDATE USING (auth.uid() = user_id);

-- Astrology profiles: own row only
CREATE POLICY astrology_profiles_all_own ON astrology_profiles FOR ALL USING (auth.uid() = user_id);

-- Mood check-ins: own rows only
CREATE POLICY mood_checkins_all_own ON mood_checkins FOR ALL USING (auth.uid() = user_id);

-- Camera sessions: own rows only
CREATE POLICY camera_scan_sessions_all_own ON camera_scan_sessions FOR ALL USING (auth.uid() = user_id);

-- Conversations: own rows only
CREATE POLICY conversation_sessions_all_own ON conversation_sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY conversation_messages_all_own ON conversation_messages FOR ALL USING (auth.uid() = user_id);

-- Daily astrology: own rows only
CREATE POLICY daily_astrology_readings_all_own ON daily_astrology_readings FOR ALL USING (auth.uid() = user_id);

-- User memories: own rows only (backend should also check ai_memory_consent)
CREATE POLICY user_memories_all_own ON user_memories FOR ALL USING (auth.uid() = user_id);

-- Notifications: own rows only
CREATE POLICY notification_schedules_all_own ON notification_schedules FOR ALL USING (auth.uid() = user_id);

-- Sensor events: own rows; null user_id for system events readable by admins
CREATE POLICY sensor_events_insert_own ON sensor_events FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY sensor_events_select_own ON sensor_events FOR SELECT USING (auth.uid() = user_id OR is_admin());

-- Safety events: own rows only
CREATE POLICY safety_events_all_own ON safety_events FOR ALL USING (auth.uid() = user_id);

-- Public content: authenticated users can read active content
CREATE POLICY uplifting_messages_read ON uplifting_messages FOR SELECT
  USING (auth.role() = 'authenticated' AND is_active = TRUE);
CREATE POLICY uplifting_messages_admin ON uplifting_messages FOR ALL
  USING (is_admin());

CREATE POLICY spiritual_content_read ON spiritual_content FOR SELECT
  USING (auth.role() = 'authenticated' AND is_active = TRUE);
CREATE POLICY spiritual_content_admin ON spiritual_content FOR ALL
  USING (is_admin());

-- Admin-only tables
CREATE POLICY audit_logs_admin ON audit_logs FOR ALL USING (is_admin());
CREATE POLICY ai_prompt_config_read ON ai_prompt_config FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY ai_prompt_config_admin ON ai_prompt_config FOR ALL USING (is_admin());

-- Seed uplifting messages
INSERT INTO uplifting_messages (title, body, category, tags, mood_min, mood_max) VALUES
  ('Morning light', 'Today is a fresh canvas. You don''t have to have it all figured out — just begin gently.', 'morning', ARRAY['gratitude'], NULL, NULL),
  ('Evening rest', 'You made it through today. Rest is not a reward — it is a need. Be kind to yourself tonight.', 'evening', ARRAY['reflection'], NULL, NULL),
  ('Low mood support', 'It''s okay to not feel okay. Your feelings are valid, and this moment will shift. You are not alone.', 'mood_low', ARRAY['grounding'], 1, 2),
  ('Energy boost', 'Your energy matters. A small step — water, breath, or a short walk — can gently shift your day.', 'energy', ARRAY['hydration', 'walk'], NULL, NULL),
  ('Stress relief', 'Pause. Take one slow breath in, and an even slower breath out. You are safe in this moment.', 'stress', ARRAY['breathing'], NULL, NULL);

-- Seed spiritual content
INSERT INTO spiritual_content (tradition, title, body, content_type, tags, mood_tags) VALUES
  ('christian', 'Peace that surpasses', 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests. — Philippians 4:6-7 (paraphrased for reflection)', 'scripture', ARRAY['prayer'], ARRAY['stress', 'anxiety']),
  ('christian', 'Morning prayer', 'Gracious Spirit, guide my steps today. Help me meet each moment with patience and grace. Amen.', 'prayer', ARRAY['prayer'], ARRAY['morning']),
  ('general_spiritual', 'Inner stillness', 'In the space between breaths, there is peace. You can return to that space anytime.', 'reflection', ARRAY['grounding'], ARRAY['stress', 'calm']),
  ('buddhist', 'Gentle awareness', 'Observe your thoughts like clouds passing. You are the sky — vast, unchanged, and at peace.', 'reflection', ARRAY['grounding'], ARRAY['anxiety']),
  ('muslim', 'Trust and patience', 'After hardship comes ease. Take one step at a time, trusting the path ahead.', 'quote', ARRAY['reflection'], ARRAY['low_mood']);

-- Seed AI prompt config
INSERT INTO ai_prompt_config (prompt_key, prompt_text) VALUES
  ('wellness_system', 'You are AuraMind, a supportive wellness companion. Never diagnose. Escalate crisis safely.'),
  ('mood_summary', 'Summarize mood empathetically. Confirm uncertainty. Suggest 2-3 practical steps.'),
  ('astrology_daily', 'Generate entertainment-only daily reflection. Include disclaimer.');
