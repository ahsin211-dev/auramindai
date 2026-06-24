import { NextRequest } from 'next/server';
import { sensorEventSchema } from '@auramind/shared';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { generateGreeting } from '@/lib/ai/client';
import { jsonResponse, errorResponse, unauthorizedResponse, parseJsonBody } from '@/lib/api-utils';

/**
 * Sensor event endpoint — supports app_open, motion, push, and future external hardware (PIR/camera).
 * Webhook-ready: external systems can POST with Bearer auth + optional WEBHOOK_SECRET header.
 */
export async function POST(request: NextRequest) {
  const webhookSecret = request.headers.get('x-webhook-secret');
  const isExternalWebhook = !!webhookSecret;

  if (isExternalWebhook && webhookSecret !== process.env.WEBHOOK_SECRET) {
    return errorResponse('Invalid webhook secret', 401);
  }

  let userId: string | null = null;
  let supabase = null;

  const rawBody = await parseJsonBody<Record<string, unknown>>(request);
  if (!rawBody) {
    return errorResponse('Invalid JSON body', 400);
  }

  if (!isExternalWebhook) {
    const auth = await getAuthenticatedUser(request);
    if (!auth.user || !auth.supabase) return unauthorizedResponse();
    userId = auth.user.id;
    supabase = auth.supabase;
  } else {
    const { createServiceSupabaseClient } = await import('@/lib/supabase/server');
    supabase = createServiceSupabaseClient();
    userId = (rawBody.userId as string) ?? null;
  }

  const parsed = sensorEventSchema.safeParse(rawBody);
  if (!parsed.success) {
    return errorResponse(parsed.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const data = parsed.data;

  const { data: prefs } = userId
    ? await supabase
        .from('user_preferences')
        .select('greeting_on_open, motion_greeting_enabled')
        .eq('user_id', userId)
        .single()
    : { data: null };

  const shouldGreet =
    data.triggeredGreeting ||
    (data.eventType === 'app_open' && prefs?.greeting_on_open) ||
    (data.eventType === 'motion' && prefs?.motion_greeting_enabled);

  const { data: event, error } = await supabase
    .from('sensor_events')
    .insert({
      user_id: userId,
      event_type: data.eventType,
      payload: data.payload,
      triggered_greeting: shouldGreet,
    })
    .select('*')
    .single();

  if (error) return errorResponse(error.message, 500);

  let greeting: string | null = null;
  if (shouldGreet && userId) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', userId)
      .single();
    const hour = new Date().getHours();
    const timeOfDay =
      hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'night';
    greeting = await generateGreeting(profile?.full_name ?? 'friend', timeOfDay);
  }

  return jsonResponse({ event, greeting, triggeredGreeting: shouldGreet });
}
