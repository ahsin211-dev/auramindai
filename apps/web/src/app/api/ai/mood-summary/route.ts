import { NextRequest } from 'next/server';
import { moodSummarySchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, badRequestResponse, serverErrorResponse } from '@/lib/auth';
import { generateMoodSummary } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const body = await request.json();
    const parsed = moodSummarySchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.errors[0]?.message ?? 'Invalid request');
    }

    const summary = await generateMoodSummary(parsed.data);
    return Response.json(summary);
  } catch (error) {
    console.error('Mood summary error:', error);
    return serverErrorResponse();
  }
}
