import { NextRequest } from 'next/server';
import { notificationScheduleSchema } from '@auramind/shared';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { jsonResponse, errorResponse, unauthorizedResponse, parseJsonBody } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const body = await parseJsonBody<unknown>(request);
  const parsed = notificationScheduleSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const data = parsed.data;

  const { data: schedule, error } = await supabase
    .from('notification_schedules')
    .upsert(
      {
        user_id: user.id,
        schedule_type: data.scheduleType,
        hour: data.hour,
        minute: data.minute,
        timezone: data.timezone,
        enabled: data.enabled,
      },
      { onConflict: 'user_id,schedule_type' }
    )
    .select('*')
    .single();

  if (error) {
    const { data: inserted, error: insertError } = await supabase
      .from('notification_schedules')
      .insert({
        user_id: user.id,
        schedule_type: data.scheduleType,
        hour: data.hour,
        minute: data.minute,
        timezone: data.timezone,
        enabled: data.enabled,
      })
      .select('*')
      .single();

    if (insertError) return errorResponse(insertError.message, 500);
    return jsonResponse({ schedule: inserted });
  }

  return jsonResponse({ schedule });
}

export async function GET(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const { data, error } = await supabase
    .from('notification_schedules')
    .select('*')
    .eq('user_id', user.id);

  if (error) return errorResponse(error.message, 500);
  return jsonResponse({ schedules: data });
}
