import { NextRequest } from 'next/server';
import { onboardingSchema } from '@auramind/shared';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { jsonResponse, errorResponse, unauthorizedResponse, parseJsonBody } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const [{ data: profile }, { data: preferences }, { data: astrology }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('user_preferences').select('*').eq('user_id', user.id).single(),
    supabase.from('astrology_profiles').select('*').eq('user_id', user.id).single(),
  ]);

  return jsonResponse({ profile, preferences, astrologyProfile: astrology });
}

export async function PATCH(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const body = await parseJsonBody<unknown>(request);
  const parsed = onboardingSchema.partial().safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const data = parsed.data;

  if (data.fullName || data.ageRange || data.timezone) {
    await supabase
      .from('profiles')
      .update({
        ...(data.fullName && { full_name: data.fullName }),
        ...(data.ageRange && { age_range: data.ageRange }),
        ...(data.timezone && { timezone: data.timezone }),
        onboarding_completed: true,
      })
      .eq('id', user.id);
  }

  await supabase
    .from('user_preferences')
    .update({
      ...(data.wellnessGoals && { wellness_goals: data.wellnessGoals }),
      ...(data.preferredTone && { preferred_tone: data.preferredTone }),
      ...(data.spiritualPreference && { spiritual_preference: data.spiritualPreference }),
      ...(data.astrologyEnabled !== undefined && { astrology_enabled: data.astrologyEnabled }),
      ...(data.spiritualEnabled !== undefined && { spiritual_enabled: data.spiritualEnabled }),
      ...(data.cameraConsent !== undefined && { camera_consent: data.cameraConsent }),
      ...(data.aiMemoryConsent !== undefined && { ai_memory_consent: data.aiMemoryConsent }),
      ...(data.pushNotificationsEnabled !== undefined && {
        push_notifications_enabled: data.pushNotificationsEnabled,
      }),
      ...(data.greetingOnOpen !== undefined && { greeting_on_open: data.greetingOnOpen }),
    })
    .eq('user_id', user.id);

  if (data.astrologyEnabled && data.birthDate && data.birthCity) {
    await supabase.from('astrology_profiles').upsert(
      {
        user_id: user.id,
        birth_date: data.birthDate,
        birth_time: data.birthTime ?? null,
        birth_city: data.birthCity,
      },
      { onConflict: 'user_id' }
    );
  }

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  const { data: preferences } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', user.id)
    .single();

  return jsonResponse({ profile, preferences });
}
