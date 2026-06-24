import { NextRequest } from 'next/server';
import { moodSummarySchema } from '@auramind/shared';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { generateMoodSummary, detectCrisisContent } from '@/lib/ai/client';
import { classifySafetyTrigger } from '@/lib/safety';
import { jsonResponse, errorResponse, unauthorizedResponse, parseJsonBody } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const body = await parseJsonBody<unknown>(request);
  const parsed = moodSummarySchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const { moodLevel, energyLevel, stressLevel, journalNote, cameraConfidence } = parsed.data;

  if (journalNote && (detectCrisisContent(journalNote) || classifySafetyTrigger(journalNote))) {
    await supabase.from('safety_events').insert({
      user_id: user.id,
      trigger_type: classifySafetyTrigger(journalNote) ?? 'crisis',
      source: 'checkin',
      message_excerpt: journalNote.slice(0, 500),
      response_shown: true,
    });
  }

  const result = await generateMoodSummary({
    moodLevel,
    energyLevel,
    stressLevel,
    journalNote,
    cameraConfidence,
  });

  return jsonResponse(result);
}
