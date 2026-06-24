import { NextRequest } from 'next/server';
import { updatePreferencesSchema, onboardingSchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, badRequestResponse, serverErrorResponse } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { upsertAstrologyProfile } from '@/lib/astrology';

export async function PATCH(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const body = await request.json();
    const supabase = getSupabaseAdmin();

    // Handle full onboarding completion
    if (body.completeOnboarding) {
      const parsed = onboardingSchema.safeParse(body);
      if (!parsed.success) {
        return badRequestResponse(parsed.error.errors[0]?.message ?? 'Invalid onboarding data');
      }

      const data = parsed.data;

      await supabase
        .from('profiles')
        .update({
          name: data.name,
          age_range: data.ageRange,
          timezone: data.timezone,
          onboarding_completed: true,
        })
        .eq('id', auth.user.id);

      await supabase
        .from('user_preferences')
        .update({
          wellness_goals: data.wellnessGoals,
          preferred_tone: data.preferredTone,
          spiritual_preference: data.spiritualPreference,
          astrology_enabled: data.astrologyEnabled,
          spiritual_enabled: data.spiritualPreference !== 'none',
          camera_consent: data.cameraConsent,
          ai_memory_consent: data.aiMemoryConsent,
          push_notifications_enabled: data.pushNotificationsEnabled,
        })
        .eq('user_id', auth.user.id);

      if (data.astrologyEnabled && data.birthDate && data.birthCity) {
        await upsertAstrologyProfile(auth.user.id, {
          birthDate: data.birthDate,
          birthTime: data.birthTime,
          birthCity: data.birthCity,
        });
      }

      return Response.json({ success: true, onboardingCompleted: true });
    }

    // Handle preference updates
    const parsed = updatePreferencesSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.errors[0]?.message ?? 'Invalid preferences');
    }

    const updates: Record<string, unknown> = {};
    const data = parsed.data;

    if (data.wellnessGoals !== undefined) updates.wellness_goals = data.wellnessGoals;
    if (data.preferredTone !== undefined) updates.preferred_tone = data.preferredTone;
    if (data.spiritualPreference !== undefined) {
      updates.spiritual_preference = data.spiritualPreference;
      if (data.spiritualEnabled === undefined) {
        updates.spiritual_enabled = data.spiritualPreference !== 'none';
      }
    }
    if (data.astrologyEnabled !== undefined) updates.astrology_enabled = data.astrologyEnabled;
    if (data.spiritualEnabled !== undefined) updates.spiritual_enabled = data.spiritualEnabled;
    if (data.cameraConsent !== undefined) updates.camera_consent = data.cameraConsent;
    if (data.aiMemoryConsent !== undefined) updates.ai_memory_consent = data.aiMemoryConsent;
    if (data.pushNotificationsEnabled !== undefined) updates.push_notifications_enabled = data.pushNotificationsEnabled;
    if (data.morningNotificationTime !== undefined) updates.morning_notification_time = data.morningNotificationTime;
    if (data.eveningNotificationTime !== undefined) updates.evening_notification_time = data.eveningNotificationTime;
    if (data.privacyShareAnalytics !== undefined) updates.privacy_share_analytics = data.privacyShareAnalytics;

    const { data: preferences, error } = await supabase
      .from('user_preferences')
      .update(updates)
      .eq('user_id', auth.user.id)
      .select()
      .single();

    if (error) {
      return serverErrorResponse(error.message);
    }

    return Response.json({ preferences });
  } catch (error) {
    console.error('Preferences error:', error);
    return serverErrorResponse();
  }
}
