import { NextRequest } from 'next/server';
import { spiritualContentQuerySchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, badRequestResponse, serverErrorResponse } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { getSpiritualContent } from '@/lib/content';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const supabase = getSupabaseAdmin();
    const { data: preferences } = await supabase
      .from('user_preferences')
      .select('spiritual_enabled, spiritual_preference')
      .eq('user_id', auth.user.id)
      .single();

    if (!preferences?.spiritual_enabled || preferences.spiritual_preference === 'none') {
      return badRequestResponse('Spiritual content is not enabled');
    }

    const { searchParams } = new URL(request.url);
    const parsed = spiritualContentQuerySchema.safeParse({
      tradition: searchParams.get('tradition') ?? preferences.spiritual_preference,
      mood: searchParams.get('mood') ?? undefined,
      contentType: searchParams.get('contentType') ?? undefined,
    });

    const content = await getSpiritualContent({
      tradition: parsed.data?.tradition ?? preferences.spiritual_preference,
      mood: parsed.data?.mood,
      contentType: parsed.data?.contentType,
    });

    if (!content) {
      return Response.json({ message: 'No spiritual content found' }, { status: 404 });
    }

    return Response.json(content);
  } catch (error) {
    console.error('Spiritual content error:', error);
    return serverErrorResponse();
  }
}
