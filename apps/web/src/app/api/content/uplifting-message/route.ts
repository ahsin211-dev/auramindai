import { NextRequest } from 'next/server';
import { upliftingMessageQuerySchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, serverErrorResponse } from '@/lib/auth';
import { getUpliftingMessage } from '@/lib/content';
import { getTimeOfDay } from '@/lib/notifications';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const { searchParams } = new URL(request.url);
    const parsed = upliftingMessageQuerySchema.safeParse({
      mood: searchParams.get('mood') ?? undefined,
      timeOfDay: searchParams.get('timeOfDay') ?? undefined,
    });

    const timeOfDay = parsed.data?.timeOfDay ?? (
      getTimeOfDay() === 'morning' ? 'morning' :
      getTimeOfDay() === 'evening' || getTimeOfDay() === 'night' ? 'evening' : 'any'
    );

    const message = await getUpliftingMessage({
      mood: parsed.data?.mood,
      timeOfDay: timeOfDay as 'morning' | 'evening' | 'any',
    });

    return Response.json(message);
  } catch (error) {
    console.error('Uplifting message error:', error);
    return serverErrorResponse();
  }
}
