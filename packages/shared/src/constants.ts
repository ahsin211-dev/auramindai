export const APP_NAME = 'AuraWell';

export const API_ROUTES = {
  AI_CHAT: '/api/ai/chat',
  AI_MOOD_SUMMARY: '/api/ai/mood-summary',
  MOOD_CHECKIN: '/api/mood/checkin',
  CAMERA_SESSION: '/api/camera/session',
  UPLIFTING_MESSAGE: '/api/content/uplifting-message',
  SPIRITUAL_CONTENT: '/api/content/spiritual',
  ASTROLOGY_DAILY: '/api/astrology/daily',
  SAFETY_REPORT: '/api/safety/report',
  NOTIFICATIONS_SCHEDULE: '/api/notifications/schedule',
  SENSOR_EVENT: '/api/sensor/event',
  USER_PROFILE: '/api/user/profile',
  USER_PREFERENCES: '/api/user/preferences',
} as const;

export const CRISIS_KEYWORDS = [
  'kill myself',
  'want to die',
  'end my life',
  'suicide',
  'self-harm',
  'self harm',
  'hurt myself',
  'cutting myself',
  "can't go on",
  'no reason to live',
  'overdose',
  'ending it all',
];

export const SAFETY_RESOURCES = [
  {
    name: '988 Suicide & Crisis Lifeline',
    description: 'Free, confidential support 24/7 for people in distress.',
    contact: '988',
    url: 'https://988lifeline.org',
  },
  {
    name: 'Crisis Text Line',
    description: 'Text-based crisis support available 24/7.',
    contact: 'Text HOME to 741741',
    url: 'https://www.crisistextline.org',
  },
  {
    name: 'Emergency Services',
    description: 'If you are in immediate danger, call emergency services.',
    contact: '911',
  },
  {
    name: 'International Association for Suicide Prevention',
    description: 'Find crisis centers worldwide.',
    contact: 'Visit website',
    url: 'https://www.iasp.info/resources/Crisis_Centres/',
  },
] as const;

export const ZODIAC_SIGNS = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const;

export const DEFAULT_GREETINGS = {
  morning: [
    'Good morning, {name}. A gentle start can set the tone for your whole day.',
    'Hello, {name}. Take a breath — you are here, and that matters.',
  ],
  afternoon: [
    'Hello, {name}. How is your day unfolding so far?',
    'Hi, {name}. A small pause can bring a lot of calm.',
  ],
  evening: [
    'Good evening, {name}. You made it through today — that is worth acknowledging.',
    'Hello, {name}. As the day winds down, be kind to yourself.',
  ],
  night: [
    'Hello, {name}. Rest is a form of care.',
    'Hi, {name}. Whatever today held, you can set it down for now.',
  ],
} as const;

export const WELLNESS_SUGGESTIONS = [
  'Take three slow, deep breaths.',
  'Write down one thing you are grateful for.',
  'Drink a glass of water.',
  'Step outside for a short walk.',
  'Stretch your shoulders and neck gently.',
  'Spend a moment in quiet reflection or prayer.',
  'Journal one sentence about how you feel.',
  'Ground yourself: name 5 things you can see.',
] as const;
