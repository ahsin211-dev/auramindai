import { NextRequest } from 'next/server';
import { chatRequestSchema } from '@auramind/shared';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { generateChatResponse, detectCrisisContent } from '@/lib/ai/client';
import { classifySafetyTrigger } from '@/lib/safety';
import { jsonResponse, errorResponse, unauthorizedResponse, parseJsonBody } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const body = await parseJsonBody<unknown>(request);
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const { message, sessionId, moodContext } = parsed.data;

  const [{ data: profile }, { data: prefs }, { data: memories }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('user_preferences').select('*').eq('user_id', user.id).single(),
    supabase
      .from('user_memories')
      .select('memory_value')
      .eq('user_id', user.id)
      .limit(10),
  ]);

  let activeSessionId = sessionId;
  if (!activeSessionId) {
    const { data: session, error } = await supabase
      .from('conversation_sessions')
      .insert({
        user_id: user.id,
        mood_context: moodContext ?? null,
        title: message.slice(0, 50),
      })
      .select('id')
      .single();
    if (error) return errorResponse(error.message, 500);
    activeSessionId = session.id;
  }

  const safetyTrigger = classifySafetyTrigger(message);
  const crisisDetected = detectCrisisContent(message) || !!safetyTrigger;

  await supabase.from('conversation_messages').insert({
    session_id: activeSessionId,
    user_id: user.id,
    role: 'user',
    content: message,
    safety_flagged: crisisDetected,
  });

  if (crisisDetected && safetyTrigger) {
    await supabase.from('safety_events').insert({
      user_id: user.id,
      trigger_type: safetyTrigger,
      source: 'chat',
      message_excerpt: message.slice(0, 500),
      response_shown: true,
    });
  }

  const { data: history } = await supabase
    .from('conversation_messages')
    .select('role, content')
    .eq('session_id', activeSessionId)
    .order('created_at', { ascending: true })
    .limit(20);

  const { message: aiMessage, safetyTriggered, suggestions } = await generateChatResponse(message, {
    userName: profile?.full_name ?? 'friend',
    tone: prefs?.preferred_tone ?? 'warm',
    goals: prefs?.wellness_goals ?? [],
    spiritualPreference: prefs?.spiritual_preference ?? 'none',
    astrologyEnabled: prefs?.astrology_enabled ?? false,
    spiritualEnabled: prefs?.spiritual_enabled ?? false,
    aiMemoryEnabled: prefs?.ai_memory_consent ?? false,
    memories: prefs?.ai_memory_consent ? memories?.map((m) => m.memory_value) : undefined,
    recentMood: moodContext
      ? {
          mood: moodContext.moodLevel ?? 3,
          energy: moodContext.energyLevel ?? 50,
          stress: moodContext.stressLevel ?? 50,
        }
      : undefined,
    conversationHistory: history
      ?.filter((m) => m.role !== 'system')
      .slice(-10)
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
  });

  await supabase.from('conversation_messages').insert({
    session_id: activeSessionId,
    user_id: user.id,
    role: 'assistant',
    content: aiMessage,
    safety_flagged: safetyTriggered,
  });

  return jsonResponse({
    sessionId: activeSessionId,
    message: aiMessage,
    safetyTriggered: safetyTriggered || crisisDetected,
    suggestions,
  });
}
