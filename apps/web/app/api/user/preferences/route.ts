import { NextRequest } from 'next/server';
import { preferencesUpdateSchema } from '@auramind/shared';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { jsonResponse, errorResponse, unauthorizedResponse, parseJsonBody } from '@/lib/api-utils';

export async function PATCH(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const body = await parseJsonBody<unknown>(request);
  const parsed = preferencesUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const data = parsed.data;

  const updatePayload: Record<string, unknown> = {};
  if (data.wellnessGoals) updatePayload.wellness_goals = data.wellnessGoals;
  if (data.preferredTone) updatePayload.preferred_tone = data.preferredTone;
  if (data.spiritualPreference) updatePayload.spiritual_preference = data.spiritualPreference;
  if (data.astrologyEnabled !== undefined) updatePayload.astrology_enabled = data.astrologyEnabled;
  if (data.spiritualEnabled !== undefined) updatePayload.spiritual_enabled = data.spiritualEnabled;
  if (data.cameraConsent !== undefined) updatePayload.camera_consent = data.cameraConsent;
  if (data.aiMemoryConsent !== undefined) updatePayload.ai_memory_consent = data.aiMemoryConsent;
  if (data.pushNotificationsEnabled !== undefined) {
    updatePayload.push_notifications_enabled = data.pushNotificationsEnabled;
  }
  if (data.greetingOnOpen !== undefined) updatePayload.greeting_on_open = data.greetingOnOpen;
  if (data.motionGreetingEnabled !== undefined) {
    updatePayload.motion_greeting_enabled = data.motionGreetingEnabled;
  }
  if (data.privacyShareAnalytics !== undefined) {
    updatePayload.privacy_share_analytics = data.privacyShareAnalytics;
  }

  const { data: preferences, error } = await supabase
    .from('user_preferences')
    .update(updatePayload)
    .eq('user_id', user.id)
    .select('*')
    .single();

  if (error) return errorResponse(error.message, 500);
  return jsonResponse({ preferences });
}

export async function GET(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const { data, error } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (error) return errorResponse(error.message, 500);
  return jsonResponse({ preferences: data });
}
