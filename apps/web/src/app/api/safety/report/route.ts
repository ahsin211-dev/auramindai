import { NextRequest } from 'next/server';
import { safetyReportSchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, badRequestResponse, serverErrorResponse } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { getSafetyResponse } from '@/lib/safety';

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const body = await request.json();
    const parsed = safetyReportSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.errors[0]?.message ?? 'Invalid request');
    }

    const supabase = getSupabaseAdmin();
    const safetyResponse = getSafetyResponse(parsed.data.eventType);

    await supabase.from('safety_events').insert({
      user_id: auth.user.id,
      event_type: parsed.data.eventType,
      source: parsed.data.source,
      content_snippet: parsed.data.contentSnippet ?? null,
      response_shown: true,
    });

    return Response.json(safetyResponse);
  } catch (error) {
    console.error('Safety report error:', error);
    return serverErrorResponse();
  }
}
