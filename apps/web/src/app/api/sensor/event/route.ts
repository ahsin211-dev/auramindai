import { NextRequest } from 'next/server';
import { sensorEventSchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, badRequestResponse, serverErrorResponse } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { getPersonalizedGreeting, getTimeOfDay } from '@/lib/notifications';

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const body = await request.json();
    const parsed = sensorEventSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.errors[0]?.message ?? 'Invalid request');
    }

    const supabase = getSupabaseAdmin();

    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', auth.user.id)
      .single();

    const timeOfDay = getTimeOfDay();
    const greeting = getPersonalizedGreeting(profile?.name ?? null, timeOfDay);

    const shouldTriggerGreeting = ['motion', 'app_open', 'push_notification', 'pir', 'camera_motion'].includes(
      parsed.data.eventType
    );

    const { data: event, error } = await supabase
      .from('sensor_events')
      .insert({
        user_id: auth.user.id,
        event_type: parsed.data.eventType,
        metadata: parsed.data.metadata ?? {},
        greeting_triggered: shouldTriggerGreeting,
      })
      .select()
      .single();

    if (error) {
      return serverErrorResponse(error.message);
    }

    return Response.json({
      event,
      greeting: shouldTriggerGreeting ? greeting : null,
    });
  } catch (error) {
    console.error('Sensor event error:', error);
    return serverErrorResponse();
  }
}
