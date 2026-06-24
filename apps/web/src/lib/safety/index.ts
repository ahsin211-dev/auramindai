import { CRISIS_KEYWORDS, SAFETY_RESOURCES } from '@wellness/shared';
import type { SafetyEventType, SafetyResponse } from '@wellness/shared';

const SAFETY_PATTERNS: { type: SafetyEventType; patterns: RegExp[] }[] = [
  {
    type: 'self_harm',
    patterns: [
      /kill\s+(my)?self/i,
      /want\s+to\s+die/i,
      /end\s+my\s+life/i,
      /suicid/i,
      /self[- ]?harm/i,
      /hurt\s+myself/i,
      /cutting\s+myself/i,
    ],
  },
  {
    type: 'crisis',
    patterns: [
      /can'?t\s+go\s+on/i,
      /no\s+reason\s+to\s+live/i,
      /ending\s+it\s+all/i,
      /overdose/i,
    ],
  },
  {
    type: 'severe_depression',
    patterns: [
      /severely\s+depressed/i,
      /can'?t\s+get\s+out\s+of\s+bed/i,
      /nothing\s+matters/i,
    ],
  },
  {
    type: 'abuse',
    patterns: [
      /being\s+abused/i,
      /hits\s+me/i,
      /afraid\s+of\s+(my\s+)?(partner|parent|spouse)/i,
    ],
  },
  {
    type: 'medical_emergency',
    patterns: [
      /chest\s+pain/i,
      /can'?t\s+breathe/i,
      /having\s+a\s+(heart\s+attack|stroke)/i,
      /medical\s+emergency/i,
    ],
  },
];

export function detectSafetyConcern(text: string): SafetyEventType | null {
  const lowerText = text.toLowerCase();

  for (const keyword of CRISIS_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      return 'self_harm';
    }
  }

  for (const { type, patterns } of SAFETY_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        return type;
      }
    }
  }

  return null;
}

export function getSafetyResponse(eventType: SafetyEventType): SafetyResponse {
  const resources = SAFETY_RESOURCES.map((r) => ({ ...r }));

  const messages: Record<SafetyEventType, string> = {
    self_harm:
      "I hear that you're going through something really difficult, and I'm glad you shared this with me. I'm a wellness companion, not a crisis counselor, and you deserve real support from someone who can help right now. Please reach out to the 988 Suicide & Crisis Lifeline (call or text 988) or text HOME to 741741. If you're in immediate danger, please call 911. You are not alone, and your life matters.",
    crisis:
      "It sounds like you're in a lot of pain right now. Please know that crisis support is available 24/7. You can call or text 988, or text HOME to 741741. If you're in immediate danger, call 911. I'm here for wellness support, but you deserve specialized help for what you're experiencing.",
    severe_depression:
      "What you're describing sounds really heavy, and I want you to know that reaching out takes courage. While I can offer gentle wellness support, what you're experiencing may benefit from speaking with a qualified mental health professional. You can also call 988 for confidential support anytime.",
    abuse:
      "I'm concerned about what you've shared. Your safety matters. If you're in immediate danger, please call 911. You can also contact the National Domestic Violence Hotline at 1-800-799-7233. You deserve to be safe.",
    medical_emergency:
      "This sounds like it could be a medical emergency. Please call 911 or go to your nearest emergency room right away. I'm a wellness companion and cannot provide medical assistance.",
    other:
      "I'm concerned about what you've shared. Please consider reaching out to a qualified professional or crisis line (988) for support. You don't have to face this alone.",
  };

  return {
    triggered: true,
    message: messages[eventType],
    resources,
  };
}
