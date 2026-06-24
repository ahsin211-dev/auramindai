export { detectCrisisContent, CRISIS_RESPONSE } from '@auramind/shared';

export interface SafetyReportInput {
  userId: string;
  triggerType: 'self_harm' | 'crisis' | 'medical_emergency' | 'abuse' | 'severe_distress';
  source: 'chat' | 'checkin' | 'journal';
  messageExcerpt?: string;
}

export function classifySafetyTrigger(text: string): SafetyReportInput['triggerType'] | null {
  const lower = text.toLowerCase();

  if (/\b(kill myself|suicide|suicidal|self[- ]?harm|hurt myself|end my life|want to die)\b/.test(lower)) {
    return 'self_harm';
  }
  if (/\b(abuse|abused|abusing me|domestic violence)\b/.test(lower)) {
    return 'abuse';
  }
  if (/\b(heart attack|can't breathe|medical emergency|overdose|911)\b/.test(lower)) {
    return 'medical_emergency';
  }
  if (/\b(severe depression|crisis|hopeless|no reason to live)\b/.test(lower)) {
    return 'crisis';
  }
  if (/\b(severely depressed|extremely depressed|unbearable pain)\b/.test(lower)) {
    return 'severe_distress';
  }

  return null;
}

export const SAFETY_RESPONSE_UI = {
  title: 'You matter — help is available',
  body: 'If you are in crisis or experiencing an emergency, please contact local emergency services or a crisis helpline immediately. AuraMind provides wellness support only and cannot provide crisis intervention.',
  actions: [
    { label: 'Call 988 (US Crisis Line)', url: 'tel:988' },
    { label: 'Call 911 (Emergency)', url: 'tel:911' },
    { label: 'Find a Helpline (International)', url: 'https://findahelpline.com' },
  ],
};
