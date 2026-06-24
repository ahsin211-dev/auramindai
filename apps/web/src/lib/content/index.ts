import { getSupabaseAdmin } from '../supabase/server';
import type { MoodLevel } from '@wellness/shared';
import { generateUpliftingMessage } from '../ai';

export async function getUpliftingMessage(options: {
  mood?: MoodLevel;
  timeOfDay?: 'morning' | 'evening' | 'any';
}): Promise<{ content: string; source: 'database' | 'ai' }> {
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from('uplifting_messages')
    .select('content, mood_tags, time_of_day')
    .eq('is_active', true)
    .in('category', ['uplifting', 'morning', 'evening']);

  if (options.timeOfDay && options.timeOfDay !== 'any') {
    query = query.or(`time_of_day.eq.${options.timeOfDay},time_of_day.eq.any`);
  }

  const { data: messages } = await query.limit(50);

  if (messages && messages.length > 0) {
    let filtered = messages;

    if (options.mood) {
      const moodMatches = messages.filter(
        (m) => !m.mood_tags?.length || m.mood_tags.includes(options.mood)
      );
      if (moodMatches.length > 0) {
        filtered = moodMatches;
      }
    }

    const selected = filtered[Math.floor(Math.random() * filtered.length)];
    return { content: selected.content, source: 'database' };
  }

  const aiMessage = await generateUpliftingMessage(options.mood);
  return { content: aiMessage, source: 'ai' };
}

export async function getSpiritualContent(options: {
  tradition?: string;
  mood?: MoodLevel;
  contentType?: string;
}): Promise<{ id: string; title: string; content: string; content_type: string } | null> {
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from('spiritual_content')
    .select('id, title, content, content_type, mood_tags, tradition')
    .eq('is_active', true);

  if (options.tradition && options.tradition !== 'none') {
    query = query.eq('tradition', options.tradition);
  }

  if (options.contentType) {
    query = query.eq('content_type', options.contentType);
  }

  const { data: items } = await query.limit(50);

  if (!items || items.length === 0) {
    return null;
  }

  let filtered = items;
  if (options.mood) {
    const moodMatches = items.filter(
      (item) => !item.mood_tags?.length || item.mood_tags.includes(options.mood)
    );
    if (moodMatches.length > 0) {
      filtered = moodMatches;
    }
  }

  const selected = filtered[Math.floor(Math.random() * filtered.length)];
  return {
    id: selected.id,
    title: selected.title,
    content: selected.content,
    content_type: selected.content_type,
  };
}
