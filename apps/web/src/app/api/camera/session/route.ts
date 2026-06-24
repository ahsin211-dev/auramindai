import { NextRequest } from 'next/server';
import { cameraSessionSchema } from '@wellness/shared';
import { getAuthUser, unauthorizedResponse, badRequestResponse, serverErrorResponse } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase/server';

// MVP placeholder: camera mood estimation uses randomized confidence
// Future: integrate MediaPipe / TensorFlow Lite
function estimateMoodFromPlaceholder(): {
  moodEstimate: 'very_low' | 'low' | 'neutral' | 'good' | 'great';
  energyEstimate: 1 | 2 | 3 | 4 | 5;
  confidenceScore: number;
} {
  const moods = ['very_low', 'low', 'neutral', 'good', 'great'] as const;
  const moodEstimate = moods[Math.floor(Math.random() * moods.length)];
  const energyEstimate = (Math.floor(Math.random() * 5) + 1) as 1 | 2 | 3 | 4 | 5;
  // MVP: low confidence to emphasize uncertainty
  const confidenceScore = 0.3 + Math.random() * 0.3;

  return { moodEstimate, energyEstimate, confidenceScore };
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) return unauthorizedResponse();

    const supabase = getSupabaseAdmin();

    const { data: preferences } = await supabase
      .from('user_preferences')
      .select('camera_consent')
      .eq('user_id', auth.user.id)
      .single();

    if (!preferences?.camera_consent) {
      return badRequestResponse('Camera consent not granted');
    }

    const body = await request.json();
    const parsed = cameraSessionSchema.safeParse(body);

    let sessionData;
    if (parsed.success && parsed.data.moodEstimate) {
      sessionData = {
        mood_estimate: parsed.data.moodEstimate,
        energy_estimate: parsed.data.energyEstimate ?? null,
        confidence_score: parsed.data.confidenceScore,
        user_corrected_mood: parsed.data.userCorrectedMood ?? null,
        user_corrected_energy: parsed.data.userCorrectedEnergy ?? null,
        metadata: parsed.data.metadata ?? {},
      };
    } else {
      const estimate = estimateMoodFromPlaceholder();
      sessionData = {
        mood_estimate: estimate.moodEstimate,
        energy_estimate: estimate.energyEstimate,
        confidence_score: estimate.confidenceScore,
        user_corrected_mood: null,
        user_corrected_energy: null,
        metadata: { mvp_placeholder: true, disclaimer: 'Estimate only — not a medical assessment' },
      };
    }

    const { data: session, error } = await supabase
      .from('camera_scan_sessions')
      .insert({
        user_id: auth.user.id,
        ...sessionData,
      })
      .select()
      .single();

    if (error) {
      return serverErrorResponse(error.message);
    }

    return Response.json({
      session,
      disclaimer: 'This is an estimate only — not a medical or psychological assessment. Please confirm or correct how you feel.',
      confirmationPrompt: `I may be sensing ${sessionData.mood_estimate?.replace('_', ' ')} energy. Does that feel accurate to you?`,
    });
  } catch (error) {
    console.error('Camera session error:', error);
    return serverErrorResponse();
  }
}
