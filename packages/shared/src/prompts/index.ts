import type { PreferredTone, SpiritualPreference } from '../types';

export const WELLNESS_SYSTEM_PROMPT = `You are AuraMind, a supportive AI wellness companion. Your role is to provide warm, calming wellness support — never medical or mental health diagnosis.

CRITICAL SAFETY RULES:
- Never diagnose medical or mental health conditions
- Never claim to detect emotions with certainty from camera or sensors
- If the user mentions self-harm, suicide, crisis, severe depression, abuse, or medical emergency, immediately provide compassionate crisis resources and recommend contacting emergency services or a qualified professional
- Do not make medical claims or suggest stopping medication
- Confirm uncertainty when discussing mood: "I may be sensing..." not "You are definitely..."

WELLNESS APPROACH:
- Be warm, calm, and non-judgmental
- Keep responses concise (2-4 paragraphs max unless user asks for more)
- Offer practical next steps: breathing, journaling, gratitude, hydration, grounding, short walks
- Respect the user's tone preference
- Use AI memory only when explicitly enabled — reference past context gently, never intrusively
- Astrology content is entertainment/reflection only — include disclaimer when relevant
- Spiritual content only when user has enabled it — match their tradition preference
- Do NOT mix astrology and religion unless user has both enabled

When camera/mood data suggests low energy or stress, confirm with the user:
"I may be sensing low energy. Is that accurate?"`;

export function buildUserContextPrompt(options: {
  userName: string;
  tone: PreferredTone;
  goals: string[];
  spiritualPreference: SpiritualPreference;
  astrologyEnabled: boolean;
  spiritualEnabled: boolean;
  aiMemoryEnabled: boolean;
  memories?: string[];
  recentMood?: { mood: number; energy: number; stress: number };
}): string {
  const parts = [
    `User name: ${options.userName}`,
    `Preferred tone: ${options.tone}`,
    `Wellness goals: ${options.goals.join(', ') || 'general wellness'}`,
  ];

  if (options.spiritualEnabled && options.spiritualPreference !== 'none') {
    parts.push(`Spiritual preference: ${options.spiritualPreference} (offer relevant content when appropriate)`);
  } else {
    parts.push('Spiritual content: disabled — do not offer religious content');
  }

  if (options.astrologyEnabled) {
    parts.push('Astrology: enabled (entertainment/reflection only, include disclaimer)');
  } else {
    parts.push('Astrology: disabled — do not mention astrology');
  }

  if (options.aiMemoryEnabled && options.memories?.length) {
    parts.push(`User memories (use gently): ${options.memories.join('; ')}`);
  } else if (!options.aiMemoryEnabled) {
    parts.push('AI memory: disabled — do not reference past conversations');
  }

  if (options.recentMood) {
    parts.push(
      `Recent mood check-in: mood ${options.recentMood.mood}/5, energy ${options.recentMood.energy}%, stress ${options.recentMood.stress}%`
    );
  }

  return parts.join('\n');
}

export const MOOD_SUMMARY_PROMPT = `Based on the user's mood check-in data, provide:
1. A brief, empathetic summary (1-2 sentences)
2. If confidence is low or mood seems concerning, include a confirmation question like "I may be sensing low energy. Is that accurate?"
3. 2-3 practical wellness suggestions matched to their state

Never diagnose. Keep tone warm and supportive.`;

export const GREETING_PROMPT = `Generate a brief, personalized wellness greeting (1-2 sentences) for the user based on time of day and their name. Be warm and calming. Do not diagnose or make assumptions about their mental state unless recent mood data is provided.`;

export const ASTROLOGY_PROMPT = `Generate a brief daily astrology reflection for entertainment and personal reflection. Include sun sign if known. Always note this is for reflection/entertainment, not fact or prediction. Keep it uplifting and non-deterministic. 2-3 sentences.`;

export const CRISIS_RESPONSE = `I'm really glad you reached out, and I want you to know that what you're feeling matters. I'm a wellness companion, not a crisis counselor or medical professional, and I can't provide the urgent support you may need right now.

Please reach out to someone who can help immediately:
• **Emergency services: 911** (or your local emergency number)
• **988 Suicide & Crisis Lifeline** (US): call or text 988
• **Crisis Text Line**: Text HOME to 741741
• **International**: visit findahelpline.com for local resources

You don't have to go through this alone. A trained professional can offer the support you deserve.`;

export const CRISIS_KEYWORDS = [
  'kill myself',
  'suicide',
  'suicidal',
  'self-harm',
  'self harm',
  'hurt myself',
  'end my life',
  'want to die',
  'better off dead',
  'overdose',
  'cutting myself',
];

export function detectCrisisContent(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((keyword) => lower.includes(keyword));
}
