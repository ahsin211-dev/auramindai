-- AuraWell Database Schema
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Custom types
CREATE TYPE age_range AS ENUM ('under_18', '18_24', '25_34', '35_44', '45_54', '55_plus');
CREATE TYPE wellness_goal AS ENUM (
  'reduce_stress', 'improve_sleep', 'build_gratitude', 'spiritual_growth',
  'emotional_balance', 'daily_motivation', 'mindfulness'
);
CREATE TYPE preferred_tone AS ENUM ('warm', 'calm', 'encouraging', 'gentle', 'playful');
CREATE TYPE spiritual_preference AS ENUM (
  'none', 'christian', 'jewish', 'muslim', 'hindu', 'buddhist',
  'spiritual_not_religious', 'other'
);
CREATE TYPE mood_level AS ENUM ('very_low', 'low', 'neutral', 'good', 'great');
CREATE TYPE content_category AS ENUM (
  'uplifting', 'spiritual', 'astrology', 'safety', 'morning', 'evening', 'crisis'
);
CREATE TYPE sensor_event_type AS ENUM (
  'motion', 'app_open', 'push_notification', 'pir', 'camera_motion'
);
CREATE TYPE safety_event_type AS ENUM (
  'self_harm', 'crisis', 'severe_depression', 'abuse', 'medical_emergency', 'other'
);
CREATE TYPE checkin_source AS ENUM ('manual', 'camera', 'ai_inferred');
CREATE TYPE message_role AS ENUM ('user', 'assistant', 'system');
CREATE TYPE spiritual_content_type AS ENUM ('scripture', 'prayer', 'quote', 'reflection');
CREATE TYPE notification_type AS ENUM ('morning', 'evening', 'mood_reminder', 'custom');
CREATE TYPE safety_source AS ENUM ('chat', 'checkin', 'camera', 'manual');
CREATE TYPE time_of_day AS ENUM ('morning', 'evening', 'any');

-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  age_range age_range,
  timezone TEXT DEFAULT 'UTC',
  onboarding_completed BOOLEAN DEFAULT FALSE,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User preferences
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  wellness_goals wellness_goal[] DEFAULT '{}',
  preferred_tone preferred_tone DEFAULT 'warm',
  spiritual_preference spiritual_preference DEFAULT 'none',
  astrology_enabled BOOLEAN DEFAULT FALSE,
  spiritual_enabled BOOLEAN DEFAULT FALSE,
  camera_consent BOOLEAN DEFAULT FALSE,
  ai_memory_consent BOOLEAN DEFAULT FALSE,
  push_notifications_enabled BOOLEAN DEFAULT FALSE,
  morning_notification_time TIME,
  evening_notification_time TIME,
  privacy_share_analytics BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Mood check-ins
CREATE TABLE mood_checkins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mood mood_level NOT NULL,
  energy_level SMALLINT NOT NULL CHECK (energy_level BETWEEN 1 AND 5),
  stress_level SMALLINT NOT NULL CHECK (stress_level BETWEEN 1 AND 5),
  journal_note TEXT,
  source checkin_source DEFAULT 'manual',
  confidence_score REAL CHECK (confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1)),
  user_confirmed BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_mood_checkins_user_created ON mood_checkins(user_id, created_at DESC);

-- Camera scan sessions
CREATE TABLE camera_scan_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  mood_estimate mood_level,
  energy_estimate SMALLINT CHECK (energy_estimate IS NULL OR (energy_estimate BETWEEN 1 AND 5)),
  confidence_score REAL NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
  user_corrected_mood mood_level,
  user_corrected_energy SMALLINT CHECK (user_corrected_energy IS NULL OR (user_corrected_energy BETWEEN 1 AND 5)),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_camera_sessions_user ON camera_scan_sessions(user_id, created_at DESC);

-- Conversation sessions
CREATE TABLE conversation_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT,
  mood_context mood_level,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversation_sessions_user ON conversation_sessions(user_id, updated_at DESC);

-- Conversation messages
CREATE TABLE conversation_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES conversation_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role message_role NOT NULL,
  content TEXT NOT NULL,
  safety_flagged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversation_messages_session ON conversation_messages(session_id, created_at);

-- Uplifting messages (admin-managed content library)
CREATE TABLE uplifting_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content TEXT NOT NULL,
  category content_category DEFAULT 'uplifting',
  mood_tags mood_level[] DEFAULT '{}',
  time_of_day time_of_day DEFAULT 'any',
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spiritual content library
CREATE TABLE spiritual_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tradition spiritual_preference NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  content_type spiritual_content_type NOT NULL,
  mood_tags mood_level[] DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Astrology profiles
CREATE TABLE astrology_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  birth_date DATE NOT NULL,
  birth_time TIME,
  birth_city TEXT NOT NULL,
  birth_timezone TEXT,
  sun_sign TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily astrology readings
CREATE TABLE daily_astrology_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  content TEXT NOT NULL,
  reflection_prompt TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, reading_date)
);

-- User memories (AI memory with consent)
CREATE TABLE user_memories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  memory_key TEXT NOT NULL,
  memory_value TEXT NOT NULL,
  source TEXT DEFAULT 'conversation',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, memory_key)
);

-- Notification schedules
CREATE TABLE notification_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  notification_type notification_type NOT NULL,
  scheduled_time TIME NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  is_active BOOLEAN DEFAULT TRUE,
  last_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notification_schedules_user ON notification_schedules(user_id);

-- Sensor events (for motion/greeting triggers)
CREATE TABLE sensor_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event_type sensor_event_type NOT NULL,
  metadata JSONB DEFAULT '{}',
  greeting_triggered BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sensor_events_user ON sensor_events(user_id, created_at DESC);

-- Safety events
CREATE TABLE safety_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event_type safety_event_type NOT NULL,
  source safety_source NOT NULL,
  content_snippet TEXT,
  response_shown BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_safety_events_user ON safety_events(user_id, created_at DESC);

-- AI prompt configuration (admin)
CREATE TABLE ai_prompt_config (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  config_key TEXT NOT NULL UNIQUE,
  config_value TEXT NOT NULL,
  description TEXT,
  updated_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  INSERT INTO user_preferences (user_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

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
CREATE TRIGGER conversation_sessions_updated_at BEFORE UPDATE ON conversation_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER astrology_profiles_updated_at BEFORE UPDATE ON astrology_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER user_memories_updated_at BEFORE UPDATE ON user_memories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE mood_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE camera_scan_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE uplifting_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE spiritual_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE astrology_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_astrology_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE sensor_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE safety_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_prompt_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper: check admin role
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- RLS Policies: profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- RLS Policies: user_preferences
CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies: mood_checkins
CREATE POLICY "Users can view own checkins"
  ON mood_checkins FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checkins"
  ON mood_checkins FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies: camera_scan_sessions
CREATE POLICY "Users can view own camera sessions"
  ON camera_scan_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own camera sessions"
  ON camera_scan_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own camera sessions"
  ON camera_scan_sessions FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies: conversation_sessions
CREATE POLICY "Users can view own sessions"
  ON conversation_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sessions"
  ON conversation_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own sessions"
  ON conversation_sessions FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies: conversation_messages
CREATE POLICY "Users can view own messages"
  ON conversation_messages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own messages"
  ON conversation_messages FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies: uplifting_messages (read active for authenticated, admin write)
CREATE POLICY "Authenticated users can read active uplifting messages"
  ON uplifting_messages FOR SELECT
  USING (auth.role() = 'authenticated' AND is_active = TRUE);
CREATE POLICY "Admins can manage uplifting messages"
  ON uplifting_messages FOR ALL USING (is_admin());

-- RLS Policies: spiritual_content
CREATE POLICY "Authenticated users can read active spiritual content"
  ON spiritual_content FOR SELECT
  USING (auth.role() = 'authenticated' AND is_active = TRUE);
CREATE POLICY "Admins can manage spiritual content"
  ON spiritual_content FOR ALL USING (is_admin());

-- RLS Policies: astrology_profiles
CREATE POLICY "Users can view own astrology profile"
  ON astrology_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own astrology profile"
  ON astrology_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own astrology profile"
  ON astrology_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own astrology profile"
  ON astrology_profiles FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies: daily_astrology_readings
CREATE POLICY "Users can view own readings"
  ON daily_astrology_readings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own readings"
  ON daily_astrology_readings FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies: user_memories
CREATE POLICY "Users can view own memories"
  ON user_memories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own memories"
  ON user_memories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own memories"
  ON user_memories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own memories"
  ON user_memories FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies: notification_schedules
CREATE POLICY "Users can manage own notifications"
  ON notification_schedules FOR ALL USING (auth.uid() = user_id);

-- RLS Policies: sensor_events
CREATE POLICY "Users can view own sensor events"
  ON sensor_events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sensor events"
  ON sensor_events FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies: safety_events
CREATE POLICY "Users can view own safety events"
  ON safety_events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own safety events"
  ON safety_events FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies: ai_prompt_config (admin only)
CREATE POLICY "Admins can manage AI config"
  ON ai_prompt_config FOR ALL USING (is_admin());
CREATE POLICY "Authenticated can read AI config"
  ON ai_prompt_config FOR SELECT USING (auth.role() = 'authenticated');

-- RLS Policies: audit_logs (admin read, system insert via service role)
CREATE POLICY "Admins can view audit logs"
  ON audit_logs FOR SELECT USING (is_admin());
CREATE POLICY "Users can insert own audit logs"
  ON audit_logs FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Seed uplifting messages
INSERT INTO uplifting_messages (content, category, mood_tags, time_of_day) VALUES
  ('You do not have to carry everything at once. One breath, one step, one moment at a time.', 'uplifting', '{neutral,low}', 'any'),
  ('Your presence in this world matters more than you may realize today.', 'uplifting', '{very_low,low}', 'any'),
  ('Small acts of kindness — even toward yourself — ripple outward.', 'uplifting', '{good,great}', 'any'),
  ('Good morning. Today is a fresh canvas. You get to choose your first gentle stroke.', 'morning', '{neutral,good}', 'morning'),
  ('As evening arrives, remember: rest is not laziness. It is restoration.', 'evening', '{neutral,low}', 'evening'),
  ('You have survived every difficult day so far. That is not nothing.', 'uplifting', '{very_low,low}', 'any'),
  ('Gratitude does not erase pain, but it can sit beside it and offer warmth.', 'uplifting', '{neutral,good}', 'any');

-- Seed spiritual content
INSERT INTO spiritual_content (tradition, title, content, content_type, mood_tags, tags) VALUES
  ('christian', 'Peace Beyond Understanding', 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests. Let peace guard your heart and mind.', 'scripture', '{low,very_low}', '{peace,anxiety}'),
  ('christian', 'Morning Prayer', 'Lord, grant me serenity for this day. Help me to be gentle with myself and others. Guide my steps toward peace.', 'prayer', '{neutral,good}', '{morning,peace}'),
  ('jewish', 'Strength in Stillness', 'Be still and know that you are held. In moments of uncertainty, return to breath, to presence, to the quiet strength within.', 'reflection', '{low,neutral}', '{stillness,strength}'),
  ('muslim', 'Trust and Patience', 'Indeed, with hardship comes ease. Trust in the journey, and be patient with yourself as you navigate each moment.', 'quote', '{low,very_low}', '{patience,trust}'),
  ('buddhist', 'Present Moment', 'The present moment is the only moment available to us, and it is the door to all moments. Breathe here, now.', 'reflection', '{neutral,good}', '{mindfulness,presence}'),
  ('spiritual_not_religious', 'Inner Light', 'Within you is a light that no darkness can extinguish. Sit quietly and let it warm you.', 'reflection', '{very_low,low}', '{light,hope}'),
  ('hindu', 'Balance and Harmony', 'Like the lotus rising through water, you too can find clarity amid difficulty. Seek balance in breath and being.', 'reflection', '{neutral,low}', '{balance,harmony}');

-- Seed safety/crisis messages
INSERT INTO uplifting_messages (content, category, mood_tags, time_of_day) VALUES
  ('If you are in crisis, please know you are not alone. Reach out to the 988 Suicide & Crisis Lifeline by calling or texting 988. If you are in immediate danger, call 911.', 'crisis', '{}', 'any'),
  ('Your life has value. Crisis support is available 24/7 — text HOME to 741741 or call 988.', 'safety', '{}', 'any');

-- Seed AI prompt config
INSERT INTO ai_prompt_config (config_key, config_value, description) VALUES
  ('max_response_tokens', '500', 'Maximum tokens for AI responses'),
  ('safety_check_enabled', 'true', 'Enable safety keyword detection'),
  ('memory_max_items', '10', 'Maximum AI memory items per user');
