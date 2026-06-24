/**
 * MVP camera mood estimation placeholder.
 * Future: MediaPipe face mesh, TensorFlow Lite emotion models, external biofeedback devices.
 * Never claims exact emotion detection — always returns low-confidence estimates for user confirmation.
 */
export interface CameraMoodEstimate {
  estimatedMood: 1 | 2 | 3 | 4 | 5;
  estimatedEnergy: number;
  confidenceScore: number;
}

export function estimateMoodFromCameraPlaceholder(): CameraMoodEstimate {
  // Placeholder: random low-confidence estimate simulating uncertain biofeedback
  const moods = [1, 2, 3, 4, 5] as const;
  const estimatedMood = moods[Math.floor(Math.random() * moods.length)];
  const estimatedEnergy = Math.floor(Math.random() * 60) + 20;
  const confidenceScore = 0.25 + Math.random() * 0.35;

  return { estimatedMood, estimatedEnergy, confidenceScore };
}

export const CAMERA_DISCLAIMER =
  'This is an approximate wellness estimate, not a medical or emotional diagnosis. Your self-reported feelings are always more accurate.';
