import { NextRequest } from 'next/server';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { getSpiritualContent } from '@/lib/content';
import { jsonResponse, errorResponse, unauthorizedResponse } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const moodTag = searchParams.get('moodTag') ?? undefined;
  const contentType = searchParams.get('contentType') ?? undefined;

  const { data: prefs } = await supabase
    .from('user_preferences')
    .select('spiritual_enabled, spiritual_preference')
    .eq('user_id', user.id)
    .single();

  if (!prefs?.spiritual_enabled || prefs.spiritual_preference === 'none') {
    return errorResponse('Spiritual content is disabled', 403, 'SPIRITUAL_DISABLED');
  }

  const content = await getSpiritualContent(supabase, {
    tradition: prefs.spiritual_preference,
    moodTag,
    contentType,
  });

  if (!content) {
    return errorResponse('No spiritual content found', 404);
  }

  return jsonResponse({ content });
}
