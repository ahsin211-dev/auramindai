import { NextRequest } from 'next/server';
import { astrologyDailySchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, badRequestResponse, serverErrorResponse } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { getOrCreateDailyReading } from '@/lib/astrology';

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const supabase = getSupabaseAdmin();
    const { data: preferences } = await supabase
      .from('user_preferences')
      .select('astrology_enabled')
      .eq('user_id', auth.user.id)
      .single();

    if (!preferences?.astrology_enabled) {
      return badRequestResponse('Astrology is not enabled');
    }

    const body = await request.json().catch(() => ({}));
    const parsed = astrologyDailySchema.safeParse(body);
    const readingDate = parsed.data?.readingDate;

    const reading = await getOrCreateDailyReading(auth.user.id, readingDate);

    if (!reading) {
      return badRequestResponse('Astrology profile not found. Please complete onboarding with birth details.');
    }

    return Response.json({
      reading,
      disclaimer: 'This reading is for reflection and entertainment only, not fact or diagnosis.',
    });
  } catch (error) {
    console.error('Astrology daily error:', error);
    return serverErrorResponse();
  }
}
