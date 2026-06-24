import { z } from 'zod';

export const ageRangeSchema = z.enum(['18-24', '25-34', '35-44', '45-54', '55-64', '65+']);

export const wellnessGoalSchema = z.enum([
  'reduce_stress',
  'improve_sleep',
  'build_habits',
  'emotional_balance',
  'spiritual_growth',
  'self_compassion',
]);

export const preferredToneSchema = z.enum(['warm', 'calm', 'encouraging', 'gentle', 'direct']);

export const spiritualPreferenceSchema = z.enum([
  'none',
  'christian',
  'jewish',
  'muslim',
  'hindu',
  'buddhist',
  'interfaith',
  'general_spiritual',
]);

export const moodLevelSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const onboardingSchema = z.object({
  fullName: z.string().min(1).max(100),
  ageRange: ageRangeSchema,
  timezone: z.string().min(1),
  wellnessGoals: z.array(wellnessGoalSchema).min(1).max(6),
  preferredTone: preferredToneSchema,
  spiritualPreference: spiritualPreferenceSchema,
  astrologyEnabled: z.boolean(),
  spiritualEnabled: z.boolean(),
  birthDate: z.string().optional(),
  birthTime: z.string().optional(),
  birthCity: z.string().optional(),
  cameraConsent: z.boolean(),
  aiMemoryConsent: z.boolean(),
  pushNotificationsEnabled: z.boolean().default(true),
  greetingOnOpen: z.boolean().default(true),
});

export const moodCheckinSchema = z.object({
  moodLevel: moodLevelSchema,
  energyLevel: z.number().min(0).max(100),
  stressLevel: z.number().min(0).max(100),
  journalNote: z.string().max(2000).optional(),
  source: z.enum(['manual', 'camera', 'ai_inferred']).default('manual'),
  aiConfidence: z.number().min(0).max(1).optional(),
  userCorrected: z.boolean().default(false),
});

export const cameraSessionSchema = z.object({
  estimatedMood: moodLevelSchema.optional(),
  estimatedEnergy: z.number().min(0).max(100).optional(),
  confidenceScore: z.number().min(0).max(1),
  userConfirmed: z.boolean().optional(),
  userCorrection: moodLevelSchema.optional(),
  metadata: z.record(z.unknown()).default({}),
});

export const chatRequestSchema = z.object({
  message: z.string().min(1).max(4000),
  sessionId: z.string().uuid().optional(),
  moodContext: moodCheckinSchema.partial().optional(),
});

export const moodSummarySchema = z.object({
  moodLevel: moodLevelSchema,
  energyLevel: z.number().min(0).max(100),
  stressLevel: z.number().min(0).max(100),
  journalNote: z.string().max(2000).optional(),
  cameraConfidence: z.number().min(0).max(1).optional(),
});

export const preferencesUpdateSchema = z.object({
  wellnessGoals: z.array(wellnessGoalSchema).optional(),
  preferredTone: preferredToneSchema.optional(),
  spiritualPreference: spiritualPreferenceSchema.optional(),
  astrologyEnabled: z.boolean().optional(),
  spiritualEnabled: z.boolean().optional(),
  cameraConsent: z.boolean().optional(),
  aiMemoryConsent: z.boolean().optional(),
  pushNotificationsEnabled: z.boolean().optional(),
  greetingOnOpen: z.boolean().optional(),
  motionGreetingEnabled: z.boolean().optional(),
  privacyShareAnalytics: z.boolean().optional(),
});

export const safetyReportSchema = z.object({
  triggerType: z.enum(['self_harm', 'crisis', 'medical_emergency', 'abuse', 'severe_distress']),
  source: z.enum(['chat', 'checkin', 'journal']),
  messageExcerpt: z.string().max(500).optional(),
});

export const notificationScheduleSchema = z.object({
  scheduleType: z.enum(['morning', 'evening', 'checkin_reminder', 'custom']),
  hour: z.number().min(0).max(23),
  minute: z.number().min(0).max(59),
  timezone: z.string(),
  enabled: z.boolean().default(true),
});

export const sensorEventSchema = z.object({
  eventType: z.enum(['motion', 'app_open', 'push', 'external_pir', 'external_camera']),
  payload: z.record(z.unknown()).default({}),
  triggeredGreeting: z.boolean().default(false),
});

export const astrologyDailySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type MoodCheckinInput = z.infer<typeof moodCheckinSchema>;
export type ChatRequestInput = z.infer<typeof chatRequestSchema>;
export type PreferencesUpdateInput = z.infer<typeof preferencesUpdateSchema>;
