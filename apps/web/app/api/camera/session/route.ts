import { NextRequest } from 'next/server';
import { cameraSessionSchema } from '@auramind/shared';
import { getAuthenticatedUser } from '@/lib/supabase/server';
import { jsonResponse, errorResponse, unauthorizedResponse, parseJsonBody } from '@/lib/api-utils';

/**
 * MVP camera mood scan — placeholder estimation.
 * Never claims exact emotion detection; stores confidence for user correction.
 * Future: integrate MediaPipe / TensorFlow Lite / external biofeedback devices.
 */
export async function POST(request: NextRequest) {
  const { user, supabase } = await getAuthenticatedUser(request);
  if (!user || !supabase) return unauthorizedResponse();

  const { data: prefs } = await supabase
    .from('user_preferences')
    .select('camera_consent')
    .eq('user_id', user.id)
    .single();

  if (!prefs?.camera_consent) {
    return errorResponse('Camera consent not granted', 403, 'CAMERA_CONSENT_REQUIRED');
  }

  const body = await parseJsonBody<unknown>(request);
  const parsed = cameraSessionSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(parsed.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const data = parsed.data;

  // MVP placeholder: if no estimates provided, generate low-confidence placeholder
  const estimatedMood = data.estimatedMood ?? 3;
  const estimatedEnergy = data.estimatedEnergy ?? 50;
  const confidenceScore = data.confidenceScore ?? 0.35;

  const { data: session, error } = await supabase
    .from('camera_scan_sessions')
    .insert({
      user_id: user.id,
      estimated_mood: estimatedMood,
      estimated_energy: estimatedEnergy,
      confidence_score: confidenceScore,
      user_confirmed: data.userConfirmed ?? null,
      user_correction: data.userCorrection ?? null,
      metadata: {
        ...data.metadata,
        mvp_placeholder: true,
        disclaimer: 'Approximate estimate only — user confirmation required',
      },
    })
    .select('*')
    .single();

  if (error) return errorResponse(error.message, 500);

  return jsonResponse({
    session,
    confirmationPrompt: confidenceScore < 0.6
      ? 'I may be sensing low energy. Is that accurate?'
      : 'Does this mood estimate feel about right to you?',
    disclaimer: 'Camera mood estimation is approximate and may be inaccurate.',
  });
}
