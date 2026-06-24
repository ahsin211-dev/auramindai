import type { SupabaseClient } from '@supabase/supabase-js';

export async function getUpliftingMessage(
  supabase: SupabaseClient,
  options: { category?: string; moodLevel?: number }
) {
  let query = supabase
    .from('uplifting_messages')
    .select('*')
    .eq('is_active', true);

  if (options.category) {
    query = query.eq('category', options.category);
  }

  if (options.moodLevel !== undefined) {
    if (options.moodLevel <= 2) {
      query = query.or('category.eq.mood_low,mood_min.lte.2');
    } else if (options.moodLevel >= 4) {
      query = query.or('category.eq.mood_high,mood_max.gte.4');
    }
  }

  const { data, error } = await query.limit(20);
  if (error) throw error;

  if (!data?.length) {
    return {
      id: 'fallback',
      title: 'A gentle reminder',
      body: 'You are doing your best, and that is enough. Take one breath, one step, one moment at a time.',
      category: 'general',
    };
  }

  const random = data[Math.floor(Math.random() * data.length)];
  return random;
}

export async function getSpiritualContent(
  supabase: SupabaseClient,
  options: { tradition: string; moodTag?: string; contentType?: string }
) {
  let query = supabase
    .from('spiritual_content')
    .select('*')
    .eq('is_active', true)
    .eq('tradition', options.tradition);

  if (options.contentType) {
    query = query.eq('content_type', options.contentType);
  }

  const { data, error } = await query.limit(20);
  if (error) throw error;

  if (!data?.length) {
    if (options.tradition !== 'general_spiritual') {
      return getSpiritualContent(supabase, { ...options, tradition: 'general_spiritual' });
    }
    return null;
  }

  if (options.moodTag) {
    const matched = data.filter((d) => d.mood_tags?.includes(options.moodTag!));
    if (matched.length) {
      return matched[Math.floor(Math.random() * matched.length)];
    }
  }

  return data[Math.floor(Math.random() * data.length)];
}

export function getTimeOfDayCategory(): 'morning' | 'evening' | 'general' {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'general';
}
