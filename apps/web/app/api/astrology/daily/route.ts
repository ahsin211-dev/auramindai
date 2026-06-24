import { NextRequest } from 'next/server';
import { astrologyDailySchema } from '@auramind/shared';
import { ASTROLOGY_DISCLAIMER } from '@auramind/shared';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { generateAstrologyReading, getSunSign } from '@/lib/ai/client';
import { jsonResponse, errorResponse, unauthorizedResponse, parseJsonBody } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const { data: prefs } = await supabase
    .from('user_preferences')
    .select('astrology_enabled')
    .eq('user_id', user.id)
    .single();

  if (!prefs?.astrology_enabled) {
    return errorResponse('Astrology is disabled', 403, 'ASTROLOGY_DISABLED');
  }

  const body = await parseJsonBody<unknown>(request);
  const parsed = astrologyDailySchema.safeParse(body ?? {});
  if (!parsed.success) {
    return errorResponse(parsed.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const readingDate = parsed.data.date ?? new Date().toISOString().split('T')[0];

  const { data: existing } = await supabase
    .from('daily_astrology_readings')
    .select('*')
    .eq('user_id', user.id)
    .eq('reading_date', readingDate)
    .single();

  if (existing) {
    return jsonResponse({ reading: existing, disclaimer: ASTROLOGY_DISCLAIMER });
  }

  const { data: astroProfile } = await supabase
    .from('astrology_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (!astroProfile) {
    return errorResponse('Astrology profile not configured', 404, 'NO_ASTRO_PROFILE');
  }

  const sunSign = getSunSign(astroProfile.birth_date);
  const reflection = await generateAstrologyReading(astroProfile.birth_date, sunSign);

  const { data: reading, error } = await supabase
    .from('daily_astrology_readings')
    .insert({
      user_id: user.id,
      reading_date: readingDate,
      sun_sign: sunSign,
      reflection,
      disclaimer: ASTROLOGY_DISCLAIMER,
    })
    .select('*')
    .single();

  if (error) return errorResponse(error.message, 500);

  return jsonResponse({ reading, disclaimer: ASTROLOGY_DISCLAIMER });
}
