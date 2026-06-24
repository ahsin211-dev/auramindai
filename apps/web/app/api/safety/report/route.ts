import { NextRequest } from 'next/server';
import { safetyReportSchema } from '@auramind/shared';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { SAFETY_RESPONSE_UI } from '@/lib/safety';
import { jsonResponse, errorResponse, unauthorizedResponse, parseJsonBody } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const body = await parseJsonBody<unknown>(request);
  const parsed = safetyReportSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const { triggerType, source, messageExcerpt } = parsed.data;

  const { data: event, error } = await supabase
    .from('safety_events')
    .insert({
      user_id: user.id,
      trigger_type: triggerType,
      source,
      message_excerpt: messageExcerpt ?? null,
      response_shown: true,
    })
    .select('*')
    .single();

  if (error) return errorResponse(error.message, 500);

  return jsonResponse({ event, response: SAFETY_RESPONSE_UI });
}
