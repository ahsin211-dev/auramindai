export type AgeRange = '18-24' | '25-34' | '35-44' | '45-54' | '55-64' | '65+';

export type WellnessGoal =
  | 'reduce_stress'
  | 'improve_sleep'
  | 'build_habits'
  | 'emotional_balance'
  | 'spiritual_growth'
  | 'self_compassion';

export type PreferredTone = 'warm' | 'calm' | 'encouraging' | 'gentle' | 'direct';

export type SpiritualPreference =
  | 'none'
  | 'christian'
  | 'jewish'
  | 'muslim'
  | 'hindu'
  | 'buddhist'
  | 'interfaith'
  | 'general_spiritual';

export type MoodLevel = 1 | 2 | 3 | 4 | 5;

export type MessageCategory =
  | 'morning'
  | 'evening'
  | 'mood_low'
  | 'mood_high'
  | 'stress'
  | 'energy'
  | 'general';

export type ContentTag =
  | 'breathing'
  | 'gratitude'
  | 'hydration'
  | 'journaling'
  | 'grounding'
  | 'prayer'
  | 'scripture'
  | 'walk'
  | 'reflection';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  age_range: AgeRange | null;
  timezone: string;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  wellness_goals: WellnessGoal[];
  preferred_tone: PreferredTone;
  spiritual_preference: SpiritualPreference;
  astrology_enabled: boolean;
  spiritual_enabled: boolean;
  camera_consent: boolean;
  ai_memory_consent: boolean;
  push_notifications_enabled: boolean;
  greeting_on_open: boolean;
  motion_greeting_enabled: boolean;
  privacy_share_analytics: boolean;
  created_at: string;
  updated_at: string;
}

export interface AstrologyProfile {
  id: string;
  user_id: string;
  birth_date: string;
  birth_time: string | null;
  birth_city: string;
  birth_timezone: string | null;
  created_at: string;
  updated_at: string;
}

export interface MoodCheckin {
  id: string;
  user_id: string;
  mood_level: MoodLevel;
  energy_level: number;
  stress_level: number;
  journal_note: string | null;
  source: 'manual' | 'camera' | 'ai_inferred';
  ai_confidence: number | null;
  user_corrected: boolean;
  created_at: string;
}

export interface CameraScanSession {
  id: string;
  user_id: string;
  estimated_mood: MoodLevel | null;
  estimated_energy: number | null;
  confidence_score: number;
  user_confirmed: boolean | null;
  user_correction: MoodLevel | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ConversationSession {
  id: string;
  user_id: string;
  title: string | null;
  mood_context: Partial<MoodCheckin> | null;
  created_at: string;
  updated_at: string;
}

export interface ConversationMessage {
  id: string;
  session_id: string;
  user_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  safety_flagged: boolean;
  created_at: string;
}

export interface UpliftingMessage {
  id: string;
  title: string | null;
  body: string;
  category: MessageCategory;
  tags: ContentTag[];
  mood_min: number | null;
  mood_max: number | null;
  is_active: boolean;
  is_ai_generated: boolean;
  created_at: string;
}

export interface SpiritualContent {
  id: string;
  tradition: SpiritualPreference;
  title: string;
  body: string;
  content_type: 'scripture' | 'prayer' | 'quote' | 'reflection';
  tags: ContentTag[];
  mood_tags: string[];
  is_active: boolean;
  created_at: string;
}

export interface DailyAstrologyReading {
  id: string;
  user_id: string;
  reading_date: string;
  sun_sign: string | null;
  reflection: string;
  disclaimer: string;
  created_at: string;
}

export interface UserMemory {
  id: string;
  user_id: string;
  memory_key: string;
  memory_value: string;
  source: 'conversation' | 'checkin' | 'onboarding';
  created_at: string;
}

export interface NotificationSchedule {
  id: string;
  user_id: string;
  schedule_type: 'morning' | 'evening' | 'checkin_reminder' | 'custom';
  hour: number;
  minute: number;
  timezone: string;
  enabled: boolean;
  created_at: string;
}

export interface SensorEvent {
  id: string;
  user_id: string | null;
  event_type: 'motion' | 'app_open' | 'push' | 'external_pir' | 'external_camera';
  payload: Record<string, unknown>;
  triggered_greeting: boolean;
  created_at: string;
}

export interface SafetyEvent {
  id: string;
  user_id: string;
  trigger_type: 'self_harm' | 'crisis' | 'medical_emergency' | 'abuse' | 'severe_distress';
  source: 'chat' | 'checkin' | 'journal';
  message_excerpt: string | null;
  response_shown: boolean;
  created_at: string;
}

export interface ApiError {
  error: string;
  code?: string;
  details?: unknown;
}

export interface ChatRequest {
  message: string;
  sessionId?: string;
  moodContext?: Partial<MoodCheckin>;
}

export interface ChatResponse {
  sessionId: string;
  message: string;
  safetyTriggered: boolean;
  suggestions?: string[];
}

export interface MoodSummaryRequest {
  moodLevel: MoodLevel;
  energyLevel: number;
  stressLevel: number;
  journalNote?: string;
  cameraConfidence?: number;
}

export interface MoodSummaryResponse {
  summary: string;
  confirmationPrompt?: string;
  suggestions: string[];
}

export interface GreetingContext {
  userName: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  lastMood?: MoodLevel;
  preferences: Partial<UserPreferences>;
}
