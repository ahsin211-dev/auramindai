import { NextRequest } from 'next/server';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { getUpliftingMessage, getTimeOfDayCategory } from '@/lib/content';
import { generateGreeting } from '@/lib/ai/client';
import { jsonResponse, unauthorizedResponse } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const moodLevel = searchParams.get('moodLevel');
  const category = searchParams.get('category') ?? getTimeOfDayCategory();

  const message = await getUpliftingMessage(supabase, {
    category,
    moodLevel: moodLevel ? parseInt(moodLevel, 10) : undefined,
  });

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  const timeOfDay = getTimeOfDayCategory();
  const greeting = await generateGreeting(profile?.full_name ?? 'friend', timeOfDay);

  return jsonResponse({ message, greeting, category });
}
