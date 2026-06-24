export const APP_NAME = 'AuraMind';

export const MOOD_LABELS: Record<number, string> = {
  1: 'Very low',
  2: 'Low',
  3: 'Neutral',
  4: 'Good',
  5: 'Great',
};

export const WELLNESS_GOAL_LABELS: Record<string, string> = {
  reduce_stress: 'Reduce stress',
  improve_sleep: 'Improve sleep',
  build_habits: 'Build healthy habits',
  emotional_balance: 'Emotional balance',
  spiritual_growth: 'Spiritual growth',
  self_compassion: 'Self-compassion',
};

export const TONE_LABELS: Record<string, string> = {
  warm: 'Warm & friendly',
  calm: 'Calm & soothing',
  encouraging: 'Encouraging',
  gentle: 'Gentle',
  direct: 'Clear & direct',
};

export const SPIRITUAL_LABELS: Record<string, string> = {
  none: 'No spiritual content',
  christian: 'Christian',
  jewish: 'Jewish',
  muslim: 'Muslim',
  hindu: 'Hindu',
  buddhist: 'Buddhist',
  interfaith: 'Interfaith',
  general_spiritual: 'General spiritual',
};

export const CRISIS_RESOURCES = {
  us: {
    emergency: '911',
    suicidePrevention: '988',
    crisisText: 'Text HOME to 741741',
  },
  international: 'https://findahelpline.com',
};

export const SAFETY_DISCLAIMER =
  'AuraMind provides wellness support only. It does not diagnose or treat medical or mental health conditions. If you are in crisis, please contact emergency services or a qualified professional immediately.';

export const ASTROLOGY_DISCLAIMER =
  'Astrology insights are for entertainment and personal reflection only. They are not factual predictions or medical advice.';

export const CAMERA_DISCLAIMER =
  'Camera mood estimation is approximate and may be inaccurate. Your self-reported feelings are always more important than any automated estimate.';

export const API_ROUTES = {
  chat: '/api/ai/chat',
  moodSummary: '/api/ai/mood-summary',
  moodCheckin: '/api/mood/checkin',
  cameraSession: '/api/camera/session',
  upliftingMessage: '/api/content/uplifting-message',
  spiritual: '/api/content/spiritual',
  astrologyDaily: '/api/astrology/daily',
  safetyReport: '/api/safety/report',
  notificationsSchedule: '/api/notifications/schedule',
  sensorEvent: '/api/sensor/event',
  profile: '/api/user/profile',
  preferences: '/api/user/preferences',
} as const;

export const SUGGESTION_TYPES = [
  'breathing exercise',
  'journaling',
  'gratitude practice',
  'hydration reminder',
  'prayer or reflection',
  'scripture or quote',
  'grounding exercise',
  'short walk',
] as const;
