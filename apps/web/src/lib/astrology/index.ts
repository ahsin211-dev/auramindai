import { getSupabaseAdmin } from '../supabase/server';
import { generateAstrologyReading, calculateSunSign } from '../ai';

export async function getOrCreateDailyReading(userId: string, readingDate?: string) {
  const supabase = getSupabaseAdmin();
  const date = readingDate ?? new Date().toISOString().split('T')[0];

  const { data: existing } = await supabase
    .from('daily_astrology_readings')
    .select('*')
    .eq('user_id', userId)
    .eq('reading_date', date)
    .single();

  if (existing) {
    return existing;
  }

  const { data: profile } = await supabase
    .from('astrology_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (!profile) {
    return null;
  }

  const sunSign = profile.sun_sign ?? calculateSunSign(profile.birth_date);
  const reading = await generateAstrologyReading(sunSign, date);

  const { data: created, error } = await supabase
    .from('daily_astrology_readings')
    .insert({
      user_id: userId,
      reading_date: date,
      content: reading.content,
      reflection_prompt: reading.reflectionPrompt,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return created;
}

export async function upsertAstrologyProfile(
  userId: string,
  data: {
    birthDate: string;
    birthTime?: string;
    birthCity: string;
    birthTimezone?: string;
  }
) {
  const supabase = getSupabaseAdmin();
  const sunSign = calculateSunSign(data.birthDate);

  const { data: profile, error } = await supabase
    .from('astrology_profiles')
    .upsert(
      {
        user_id: userId,
        birth_date: data.birthDate,
        birth_time: data.birthTime ?? null,
        birth_city: data.birthCity,
        birth_timezone: data.birthTimezone ?? null,
        sun_sign: sunSign,
      },
      { onConflict: 'user_id' }
    )
    .select()
    .single();

  if (error) throw error;
  return profile;
}
