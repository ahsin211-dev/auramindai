import { z } from 'zod';

export const ageRangeSchema = z.enum([
  'under_18',
  '18_24',
  '25_34',
  '35_44',
  '45_54',
  '55_plus',
]);

export const wellnessGoalSchema = z.enum([
  'reduce_stress',
  'improve_sleep',
  'build_gratitude',
  'spiritual_growth',
  'emotional_balance',
  'daily_motivation',
  'mindfulness',
]);

export const preferredToneSchema = z.enum([
  'warm',
  'calm',
  'encouraging',
  'gentle',
  'playful',
]);

export const spiritualPreferenceSchema = z.enum([
  'none',
  'christian',
  'jewish',
  'muslim',
  'hindu',
  'buddhist',
  'spiritual_not_religious',
  'other',
]);

export const moodLevelSchema = z.enum([
  'very_low',
  'low',
  'neutral',
  'good',
  'great',
]);

export const energyLevelSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const stressLevelSchema = energyLevelSchema;

export const onboardingSchema = z.object({
  name: z.string().min(1).max(100),
  ageRange: ageRangeSchema,
  timezone: z.string().min(1),
  wellnessGoals: z.array(wellnessGoalSchema).min(1).max(7),
  preferredTone: preferredToneSchema,
  spiritualPreference: spiritualPreferenceSchema,
  astrologyEnabled: z.boolean(),
  birthDate: z.string().optional(),
  birthTime: z.string().optional(),
  birthCity: z.string().optional(),
  cameraConsent: z.boolean(),
  aiMemoryConsent: z.boolean(),
  pushNotificationsEnabled: z.boolean(),
});

export const updatePreferencesSchema = z.object({
  wellnessGoals: z.array(wellnessGoalSchema).min(1).max(7).optional(),
  preferredTone: preferredToneSchema.optional(),
  spiritualPreference: spiritualPreferenceSchema.optional(),
  astrologyEnabled: z.boolean().optional(),
  spiritualEnabled: z.boolean().optional(),
  cameraConsent: z.boolean().optional(),
  aiMemoryConsent: z.boolean().optional(),
  pushNotificationsEnabled: z.boolean().optional(),
  morningNotificationTime: z.string().nullable().optional(),
  eveningNotificationTime: z.string().nullable().optional(),
  privacyShareAnalytics: z.boolean().optional(),
});

export const moodCheckinSchema = z.object({
  mood: moodLevelSchema,
  energyLevel: energyLevelSchema,
  stressLevel: stressLevelSchema,
  journalNote: z.string().max(2000).optional(),
  source: z.enum(['manual', 'camera', 'ai_inferred']).default('manual'),
  confidenceScore: z.number().min(0).max(1).optional(),
  userConfirmed: z.boolean().default(true),
});

export const cameraSessionSchema = z.object({
  moodEstimate: moodLevelSchema.optional(),
  energyEstimate: energyLevelSchema.optional(),
  confidenceScore: z.number().min(0).max(1),
  metadata: z.record(z.unknown()).optional(),
  userCorrectedMood: moodLevelSchema.optional(),
  userCorrectedEnergy: energyLevelSchema.optional(),
});

export const aiChatSchema = z.object({
  message: z.string().min(1).max(4000),
  sessionId: z.string().uuid().optional(),
  moodContext: moodLevelSchema.optional(),
  energyLevel: energyLevelSchema.optional(),
  stressLevel: stressLevelSchema.optional(),
});

export const moodSummarySchema = z.object({
  mood: moodLevelSchema,
  energyLevel: energyLevelSchema,
  stressLevel: stressLevelSchema,
  journalNote: z.string().max(2000).optional(),
  cameraConfidence: z.number().min(0).max(1).optional(),
});

export const astrologyDailySchema = z.object({
  readingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const safetyReportSchema = z.object({
  eventType: z.enum([
    'self_harm',
    'crisis',
    'severe_depression',
    'abuse',
    'medical_emergency',
    'other',
  ]),
  source: z.enum(['chat', 'checkin', 'camera', 'manual']),
  contentSnippet: z.string().max(500).optional(),
});

export const notificationScheduleSchema = z.object({
  notificationType: z.enum(['morning', 'evening', 'mood_reminder', 'custom']),
  scheduledTime: z.string().regex(/^\d{2}:\d{2}$/),
  timezone: z.string().min(1),
  isActive: z.boolean().default(true),
});

export const sensorEventSchema = z.object({
  eventType: z.enum(['motion', 'app_open', 'push_notification', 'pir', 'camera_motion']),
  metadata: z.record(z.unknown()).optional(),
});

export const upliftingMessageQuerySchema = z.object({
  mood: moodLevelSchema.optional(),
  timeOfDay: z.enum(['morning', 'evening', 'any']).optional(),
});

export const spiritualContentQuerySchema = z.object({
  tradition: spiritualPreferenceSchema.optional(),
  mood: moodLevelSchema.optional(),
  contentType: z.enum(['scripture', 'prayer', 'quote', 'reflection']).optional(),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
export type MoodCheckinInput = z.infer<typeof moodCheckinSchema>;
export type CameraSessionInput = z.infer<typeof cameraSessionSchema>;
export type AiChatInput = z.infer<typeof aiChatSchema>;
export type MoodSummaryInput = z.infer<typeof moodSummarySchema>;
