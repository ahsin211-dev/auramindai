import { NextRequest } from 'next/server';
import { notificationScheduleSchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, badRequestResponse, serverErrorResponse } from '@/lib/auth';
import { scheduleNotification } from '@/lib/notifications';

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const body = await request.json();
    const parsed = notificationScheduleSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.errors[0]?.message ?? 'Invalid request');
    }

    const schedule = await scheduleNotification(auth.user.id, {
      notificationType: parsed.data.notificationType,
      scheduledTime: parsed.data.scheduledTime,
      timezone: parsed.data.timezone,
      isActive: parsed.data.isActive,
    });

    return Response.json({ schedule });
  } catch (error) {
    console.error('Notification schedule error:', error);
    return serverErrorResponse();
  }
}
