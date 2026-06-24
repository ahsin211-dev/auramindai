import { NextRequest } from 'next/server';
import { moodCheckinSchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, badRequestResponse, serverErrorResponse } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { detectSafetyConcern } from '@/lib/safety';

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const body = await request.json();
    const parsed = moodCheckinSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.errors[0]?.message ?? 'Invalid request');
    }

    const supabase = getSupabaseAdmin();
    const data = parsed.data;

    if (data.journalNote) {
      const safetyType = detectSafetyConcern(data.journalNote);
      if (safetyType) {
        await supabase.from('safety_events').insert({
          user_id: auth.user.id,
          event_type: safetyType,
          source: 'checkin',
          content_snippet: data.journalNote.slice(0, 500),
          response_shown: false,
        });
      }
    }

    const { data: checkin, error } = await supabase
      .from('mood_checkins')
      .insert({
        user_id: auth.user.id,
        mood: data.mood,
        energy_level: data.energyLevel,
        stress_level: data.stressLevel,
        journal_note: data.journalNote ?? null,
        source: data.source,
        confidence_score: data.confidenceScore ?? null,
        user_confirmed: data.userConfirmed,
      })
      .select()
      .single();

    if (error) {
      return serverErrorResponse(error.message);
    }

    return Response.json({ checkin });
  } catch (error) {
    console.error('Mood checkin error:', error);
    return serverErrorResponse();
  }
}
