import { NextRequest } from 'next/server';
import { aiChatSchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, badRequestResponse, serverErrorResponse } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { detectSafetyConcern, getSafetyResponse } from '@/lib/safety';
import { generateChatResponse } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const body = await request.json();
    const parsed = aiChatSchema.safeParse(body);
    if (!parsed.success) {
      return badRequestResponse(parsed.error.errors[0]?.message ?? 'Invalid request');
    }

    const { message, sessionId, moodContext, energyLevel, stressLevel } = parsed.data;
    const supabase = getSupabaseAdmin();

    // Safety check — must run before AI response
    const safetyType = detectSafetyConcern(message);
    if (safetyType) {
      const safetyResponse = getSafetyResponse(safetyType);

      await supabase.from('safety_events').insert({
        user_id: auth.user.id,
        event_type: safetyType,
        source: 'chat',
        content_snippet: message.slice(0, 500),
        response_shown: true,
      });

      let session = sessionId;
      if (!session) {
        const { data: newSession } = await supabase
          .from('conversation_sessions')
          .insert({ user_id: auth.user.id, mood_context: moodContext ?? null })
          .select('id')
          .single();
        session = newSession?.id;
      }

      if (session) {
        await supabase.from('conversation_messages').insert([
          { session_id: session, user_id: auth.user.id, role: 'user', content: message, safety_flagged: true },
          { session_id: session, user_id: auth.user.id, role: 'assistant', content: safetyResponse.message, safety_flagged: true },
        ]);
      }

      return Response.json({
        sessionId: session,
        message: safetyResponse.message,
        safetyTriggered: true,
        safetyMessage: safetyResponse.message,
        resources: safetyResponse.resources,
      });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', auth.user.id)
      .single();

    const { data: preferences } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', auth.user.id)
      .single();

    let memories: string[] = [];
    if (preferences?.ai_memory_consent) {
      const { data: userMemories } = await supabase
        .from('user_memories')
        .select('memory_key, memory_value')
        .eq('user_id', auth.user.id)
        .limit(10);
      memories = (userMemories ?? []).map((m) => `${m.memory_key}: ${m.memory_value}`);
    }

    let session = sessionId;
    if (!session) {
      const { data: newSession } = await supabase
        .from('conversation_sessions')
        .insert({ user_id: auth.user.id, mood_context: moodContext ?? null })
        .select('id')
        .single();
      session = newSession?.id;
    }

    if (!session) {
      return serverErrorResponse('Failed to create conversation session');
    }

    const { data: history } = await supabase
      .from('conversation_messages')
      .select('role, content')
      .eq('session_id', session)
      .order('created_at', { ascending: true })
      .limit(20);

    const chatMessages = [
      ...(history ?? []).map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user' as const, content: message },
    ];

    const aiResponse = await generateChatResponse(chatMessages, {
      name: profile?.name ?? undefined,
      preferredTone: preferences?.preferred_tone,
      spiritualPreference: preferences?.spiritual_preference,
      spiritualEnabled: preferences?.spiritual_enabled,
      astrologyEnabled: preferences?.astrology_enabled,
      wellnessGoals: preferences?.wellness_goals,
      moodContext,
      energyLevel,
      stressLevel,
      memories,
    });

    await supabase.from('conversation_messages').insert([
      { session_id: session, user_id: auth.user.id, role: 'user', content: message },
      { session_id: session, user_id: auth.user.id, role: 'assistant', content: aiResponse },
    ]);

    await supabase
      .from('conversation_sessions')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', session);

    return Response.json({
      sessionId: session,
      message: aiResponse,
      safetyTriggered: false,
    });
  } catch (error) {
    console.error('AI chat error:', error);
    return serverErrorResponse();
  }
}
