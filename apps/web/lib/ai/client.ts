import OpenAI from 'openai';
import {
  WELLNESS_SYSTEM_PROMPT,
  buildUserContextPrompt,
  MOOD_SUMMARY_PROMPT,
  GREETING_PROMPT,
  ASTROLOGY_PROMPT,
  CRISIS_RESPONSE,
  detectCrisisContent,
} from '@auramind/shared';

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export interface ChatContext {
  userName: string;
  tone: string;
  goals: string[];
  spiritualPreference: string;
  astrologyEnabled: boolean;
  spiritualEnabled: boolean;
  aiMemoryEnabled: boolean;
  memories?: string[];
  recentMood?: { mood: number; energy: number; stress: number };
  conversationHistory?: { role: 'user' | 'assistant'; content: string }[];
}

export async function generateChatResponse(
  userMessage: string,
  context: ChatContext
): Promise<{ message: string; safetyTriggered: boolean; suggestions: string[] }> {
  if (detectCrisisContent(userMessage)) {
    return {
      message: CRISIS_RESPONSE,
      safetyTriggered: true,
      suggestions: ['Contact 988 or emergency services', 'Reach out to someone you trust'],
    };
  }

  if (!openai) {
    return {
      message: getFallbackChatResponse(userMessage, context),
      safetyTriggered: false,
      suggestions: ['Try a breathing exercise', 'Write in your journal', 'Take a short walk'],
    };
  }

  const systemPrompt = `${WELLNESS_SYSTEM_PROMPT}\n\n${buildUserContextPrompt({
    userName: context.userName,
    tone: context.tone as 'warm' | 'calm' | 'encouraging' | 'gentle' | 'direct',
    goals: context.goals,
    spiritualPreference: context.spiritualPreference as 'none' | 'christian' | 'jewish' | 'muslim' | 'hindu' | 'buddhist' | 'interfaith' | 'general_spiritual',
    astrologyEnabled: context.astrologyEnabled,
    spiritualEnabled: context.spiritualEnabled,
    aiMemoryEnabled: context.aiMemoryEnabled,
    memories: context.memories,
    recentMood: context.recentMood,
  })}`;

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...(context.conversationHistory ?? []).map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user', content: userMessage },
  ];

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    max_tokens: 500,
    temperature: 0.7,
  });

  const message = completion.choices[0]?.message?.content ?? getFallbackChatResponse(userMessage, context);
  const suggestions = extractSuggestions(message);

  return { message, safetyTriggered: false, suggestions };
}

export async function generateMoodSummary(input: {
  moodLevel: number;
  energyLevel: number;
  stressLevel: number;
  journalNote?: string;
  cameraConfidence?: number;
}): Promise<{ summary: string; confirmationPrompt?: string; suggestions: string[] }> {
  const lowEnergy = input.energyLevel < 40;
  const highStress = input.stressLevel > 70;
  const lowMood = input.moodLevel <= 2;
  const uncertain = input.cameraConfidence !== undefined && input.cameraConfidence < 0.6;

  if (!openai) {
    return getFallbackMoodSummary(input);
  }

  const userContent = `Mood: ${input.moodLevel}/5, Energy: ${input.energyLevel}%, Stress: ${input.stressLevel}%${
    input.journalNote ? `\nJournal: ${input.journalNote}` : ''
  }${input.cameraConfidence !== undefined ? `\nCamera confidence: ${(input.cameraConfidence * 100).toFixed(0)}%` : ''}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: MOOD_SUMMARY_PROMPT },
      { role: 'user', content: userContent },
    ],
    max_tokens: 300,
    temperature: 0.7,
  });

  const summary = completion.choices[0]?.message?.content ?? '';
  let confirmationPrompt: string | undefined;

  if (uncertain || (lowEnergy && input.cameraConfidence !== undefined)) {
    confirmationPrompt = 'I may be sensing low energy. Is that accurate?';
  } else if (lowMood || highStress) {
    confirmationPrompt = 'It sounds like today might be challenging. Does that feel accurate to you?';
  }

  return {
    summary,
    confirmationPrompt,
    suggestions: extractSuggestions(summary),
  };
}

export async function generateGreeting(userName: string, timeOfDay: string): Promise<string> {
  if (!openai) {
    const greetings: Record<string, string> = {
      morning: `Good morning, ${userName}. A new day awaits — take it one gentle step at a time.`,
      afternoon: `Good afternoon, ${userName}. Remember to pause and breathe amidst your day.`,
      evening: `Good evening, ${userName}. You've made it through today. Be kind to yourself tonight.`,
      night: `Hello, ${userName}. Rest is a gift you deserve.`,
    };
    return greetings[timeOfDay] ?? `Hello, ${userName}. I'm here to support your wellness journey.`;
  }

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: GREETING_PROMPT },
      { role: 'user', content: `Name: ${userName}, Time: ${timeOfDay}` },
    ],
    max_tokens: 100,
    temperature: 0.8,
  });

  return completion.choices[0]?.message?.content ?? `Hello, ${userName}. Welcome back.`;
}

export async function generateAstrologyReading(birthDate: string, sunSign?: string): Promise<string> {
  if (!openai) {
    return `Today's reflection invites you to notice small moments of beauty. ${ASTROLOGY_DISCLAIMER_SHORT}`;
  }

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: ASTROLOGY_PROMPT },
      { role: 'user', content: `Birth date: ${birthDate}${sunSign ? `, Sun sign: ${sunSign}` : ''}` },
    ],
    max_tokens: 200,
    temperature: 0.8,
  });

  return completion.choices[0]?.message?.content ?? getFallbackAstrology();
}

const ASTROLOGY_DISCLAIMER_SHORT = 'For entertainment and reflection only — not a prediction or fact.';

function getFallbackAstrology(): string {
  return `The stars invite gentle reflection today. Notice what brings you peace, and let that guide your choices. ${ASTROLOGY_DISCLAIMER_SHORT}`;
}

function getFallbackChatResponse(message: string, context: ChatContext): string {
  return `Thank you for sharing, ${context.userName}. I'm here to support you. Remember, I'm a wellness companion — not a medical professional. Would you like to try a breathing exercise, journaling, or a short grounding practice?`;
}

function getFallbackMoodSummary(input: {
  moodLevel: number;
  energyLevel: number;
  stressLevel: number;
}): { summary: string; confirmationPrompt?: string; suggestions: string[] } {
  const moodLabels = ['', 'very low', 'low', 'neutral', 'good', 'great'];
  const summary = `You're checking in with a ${moodLabels[input.moodLevel]} mood, ${input.energyLevel}% energy, and ${input.stressLevel}% stress. Thank you for taking this moment for yourself.`;

  let confirmationPrompt: string | undefined;
  if (input.energyLevel < 40) {
    confirmationPrompt = 'I may be sensing low energy. Is that accurate?';
  }

  const suggestions: string[] = [];
  if (input.stressLevel > 60) suggestions.push('Try a 4-7-8 breathing exercise');
  if (input.moodLevel <= 2) suggestions.push('Write three things you\'re grateful for');
  if (input.energyLevel < 40) suggestions.push('Consider a short walk or stretching break');
  if (suggestions.length === 0) suggestions.push('Stay hydrated', 'Take a mindful breath');

  return { summary, confirmationPrompt, suggestions };
}

function extractSuggestions(text: string): string[] {
  const lines = text.split('\n').filter((l) => l.match(/^[-•*]\s/) || l.match(/^\d+\.\s/));
  if (lines.length > 0) {
    return lines.slice(0, 3).map((l) => l.replace(/^[-•*\d.]+\s*/, '').trim());
  }
  return ['Try a breathing exercise', 'Write in your journal'];
}

export function getSunSign(birthDate: string): string {
  const date = new Date(birthDate);
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();

  const signs: [number, number, string][] = [
    [1, 20, 'Capricorn'], [2, 19, 'Aquarius'], [2, 20, 'Pisces'],
    [3, 20, 'Aries'], [4, 20, 'Taurus'], [4, 21, 'Gemini'],
    [5, 21, 'Cancer'], [6, 21, 'Leo'], [6, 22, 'Virgo'],
    [7, 23, 'Libra'], [8, 23, 'Scorpio'], [8, 24, 'Sagittarius'],
    [9, 23, 'Capricorn'], [10, 23, 'Aquarius'], [11, 22, 'Pisces'],
    [12, 22, 'Aries'],
  ];

  for (let i = signs.length - 1; i >= 0; i--) {
    const [m, d, sign] = signs[i];
    if (month > m || (month === m && day >= d)) return sign;
  }
  return 'Capricorn';
}

export { detectCrisisContent, CRISIS_RESPONSE };
