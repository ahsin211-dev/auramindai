export type AgeRange = 'under_18' | '18_24' | '25_34' | '35_44' | '45_54' | '55_plus';

export type WellnessGoal =
  | 'reduce_stress'
  | 'improve_sleep'
  | 'build_gratitude'
  | 'spiritual_growth'
  | 'emotional_balance'
  | 'daily_motivation'
  | 'mindfulness';

export type PreferredTone = 'warm' | 'calm' | 'encouraging' | 'gentle' | 'playful';

export type SpiritualPreference =
  | 'none'
  | 'christian'
  | 'jewish'
  | 'muslim'
  | 'hindu'
  | 'buddhist'
  | 'spiritual_not_religious'
  | 'other';

export type MoodLevel = 'very_low' | 'low' | 'neutral' | 'good' | 'great';

export type EnergyLevel = 1 | 2 | 3 | 4 | 5;

export type StressLevel = 1 | 2 | 3 | 4 | 5;

export type ContentCategory =
  | 'uplifting'
  | 'spiritual'
  | 'astrology'
  | 'safety'
  | 'morning'
  | 'evening'
  | 'crisis';

export type SensorEventType = 'motion' | 'app_open' | 'push_notification' | 'pir' | 'camera_motion';

export type SafetyEventType =
  | 'self_harm'
  | 'crisis'
  | 'severe_depression'
  | 'abuse'
  | 'medical_emergency'
  | 'other';

export interface Profile {
  id: string;
  email: string;
  name: string | null;
  age_range: AgeRange | null;
  timezone: string | null;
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
  morning_notification_time: string | null;
  evening_notification_time: string | null;
  privacy_share_analytics: boolean;
  created_at: string;
  updated_at: string;
}

export interface MoodCheckin {
  id: string;
  user_id: string;
  mood: MoodLevel;
  energy_level: EnergyLevel;
  stress_level: StressLevel;
  journal_note: string | null;
  source: 'manual' | 'camera' | 'ai_inferred';
  confidence_score: number | null;
  user_confirmed: boolean;
  created_at: string;
}

export interface CameraScanSession {
  id: string;
  user_id: string;
  mood_estimate: MoodLevel | null;
  energy_estimate: EnergyLevel | null;
  confidence_score: number;
  user_corrected_mood: MoodLevel | null;
  user_corrected_energy: EnergyLevel | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface ConversationSession {
  id: string;
  user_id: string;
  title: string | null;
  mood_context: MoodLevel | null;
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
  content: string;
  category: ContentCategory;
  mood_tags: MoodLevel[];
  time_of_day: 'morning' | 'evening' | 'any' | null;
  is_active: boolean;
  created_at: string;
}

export interface SpiritualContent {
  id: string;
  tradition: SpiritualPreference;
  title: string;
  content: string;
  content_type: 'scripture' | 'prayer' | 'quote' | 'reflection';
  mood_tags: MoodLevel[];
  tags: string[];
  is_active: boolean;
  created_at: string;
}

export interface AstrologyProfile {
  id: string;
  user_id: string;
  birth_date: string;
  birth_time: string | null;
  birth_city: string;
  birth_timezone: string | null;
  sun_sign: string | null;
  created_at: string;
  updated_at: string;
}

export interface DailyAstrologyReading {
  id: string;
  user_id: string;
  reading_date: string;
  content: string;
  reflection_prompt: string | null;
  created_at: string;
}

export interface UserMemory {
  id: string;
  user_id: string;
  memory_key: string;
  memory_value: string;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationSchedule {
  id: string;
  user_id: string;
  notification_type: 'morning' | 'evening' | 'mood_reminder' | 'custom';
  scheduled_time: string;
  timezone: string;
  is_active: boolean;
  last_sent_at: string | null;
  created_at: string;
}

export interface SensorEvent {
  id: string;
  user_id: string;
  event_type: SensorEventType;
  metadata: Record<string, unknown>;
  greeting_triggered: boolean;
  created_at: string;
}

export interface SafetyEvent {
  id: string;
  user_id: string;
  event_type: SafetyEventType;
  source: 'chat' | 'checkin' | 'camera' | 'manual';
  content_snippet: string | null;
  response_shown: boolean;
  created_at: string;
}

export interface AiChatRequest {
  message: string;
  sessionId?: string;
  moodContext?: MoodLevel;
  energyLevel?: EnergyLevel;
  stressLevel?: StressLevel;
}

export interface AiChatResponse {
  sessionId: string;
  message: string;
  safetyTriggered: boolean;
  safetyMessage?: string;
}

export interface MoodSummaryRequest {
  mood: MoodLevel;
  energyLevel: EnergyLevel;
  stressLevel: StressLevel;
  journalNote?: string;
  cameraConfidence?: number;
}

export interface MoodSummaryResponse {
  summary: string;
  confirmationPrompt: string;
  suggestions: string[];
}

export interface SafetyResponse {
  triggered: boolean;
  message: string;
  resources: SafetyResource[];
}

export interface SafetyResource {
  name: string;
  description: string;
  contact: string;
  url?: string;
}

export const MOOD_LABELS: Record<MoodLevel, string> = {
  very_low: 'Very Low',
  low: 'Low',
  neutral: 'Neutral',
  good: 'Good',
  great: 'Great',
};

export const WELLNESS_GOAL_LABELS: Record<WellnessGoal, string> = {
  reduce_stress: 'Reduce Stress',
  improve_sleep: 'Improve Sleep',
  build_gratitude: 'Build Gratitude',
  spiritual_growth: 'Spiritual Growth',
  emotional_balance: 'Emotional Balance',
  daily_motivation: 'Daily Motivation',
  mindfulness: 'Mindfulness',
};

export const SPIRITUAL_PREFERENCE_LABELS: Record<SpiritualPreference, string> = {
  none: 'None',
  christian: 'Christian',
  jewish: 'Jewish',
  muslim: 'Muslim',
  hindu: 'Hindu',
  buddhist: 'Buddhist',
  spiritual_not_religious: 'Spiritual (Not Religious)',
  other: 'Other',
};
