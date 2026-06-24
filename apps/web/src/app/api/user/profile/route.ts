import { NextRequest } from 'next/server';
import { getAuthUser, unauthorizedResponse, serverErrorResponse } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { getPersonalizedGreeting, getTimeOfDay } from '@/lib/notifications';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const supabase = getSupabaseAdmin();

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', auth.user.id)
      .single();

    if (profileError) {
      return serverErrorResponse(profileError.message);
    }

    const { data: preferences } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', auth.user.id)
      .single();

    const { data: latestCheckin } = await supabase
      .from('mood_checkins')
      .select('*')
      .eq('user_id', auth.user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    const greeting = getPersonalizedGreeting(profile.name, getTimeOfDay());

    return Response.json({
      profile,
      preferences,
      latestCheckin,
      greeting,
    });
  } catch (error) {
    console.error('Profile error:', error);
    return serverErrorResponse();
  }
}
