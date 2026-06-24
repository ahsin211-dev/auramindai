import { NextRequest } from 'next/server';
import { moodCheckinSchema } from '@auramind/shared';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { generateMoodSummary, detectCrisisContent } from '@/lib/ai/client';
import { classifySafetyTrigger } from '@/lib/safety';
import { jsonResponse, errorResponse, unauthorizedResponse, parseJsonBody } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const body = await parseJsonBody<unknown>(request);
  const parsed = moodCheckinSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const data = parsed.data;

  if (data.journalNote && detectCrisisContent(data.journalNote)) {
    await supabase.from('safety_events').insert({
      user_id: user.id,
      trigger_type: classifySafetyTrigger(data.journalNote) ?? 'crisis',
      source: 'checkin',
      message_excerpt: data.journalNote.slice(0, 500),
      response_shown: true,
    });
  }

  const { data: checkin, error } = await supabase
    .from('mood_checkins')
    .insert({
      user_id: user.id,
      mood_level: data.moodLevel,
      energy_level: data.energyLevel,
      stress_level: data.stressLevel,
      journal_note: data.journalNote ?? null,
      source: data.source,
      ai_confidence: data.aiConfidence ?? null,
      user_corrected: data.userCorrected,
    })
    .select('*')
    .single();

  if (error) return errorResponse(error.message, 500);

  const summary = await generateMoodSummary({
    moodLevel: data.moodLevel,
    energyLevel: data.energyLevel,
    stressLevel: data.stressLevel,
    journalNote: data.journalNote,
    cameraConfidence: data.aiConfidence,
  });

  return jsonResponse({ checkin, ...summary });
}
