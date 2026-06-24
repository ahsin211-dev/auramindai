import OpenAI from 'openai';
import {
  buildSystemPrompt,
  MOOD_SUMMARY_PROMPT,
  ASTROLOGY_DAILY_PROMPT,
  UPLIFTING_MESSAGE_PROMPT,
  SAFETY_RESPONSE_PROMPT,
} from '@wellness/shared';
import type { MoodLevel, PreferredTone, SpiritualPreference } from '@wellness/shared';

type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

function getOpenAIClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

export async function generateChatResponse(
  messages: ChatMessage[],
  systemOptions: Parameters<typeof buildSystemPrompt>[0],
  safetyMode = false
): Promise<string> {
  const client = getOpenAIClient();

  const systemPrompt = safetyMode
    ? SAFETY_RESPONSE_PROMPT
    : buildSystemPrompt(systemOptions);

  if (!client) {
    return getFallbackChatResponse(messages, systemOptions, safetyMode);
  }

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      max_tokens: 500,
      temperature: 0.7,
    });
    return response.choices[0]?.message?.content ?? getFallbackChatResponse(messages, systemOptions, safetyMode);
  } catch {
    return getFallbackChatResponse(messages, systemOptions, safetyMode);
  }
}

export async function generateMoodSummary(data: {
  mood: MoodLevel;
  energyLevel: number;
  stressLevel: number;
  journalNote?: string;
  cameraConfidence?: number;
}): Promise<{ summary: string; confirmationPrompt: string; suggestions: string[] }> {
  const client = getOpenAIClient();

  const userContent = JSON.stringify(data);

  if (client) {
    try {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: MOOD_SUMMARY_PROMPT },
          { role: 'user', content: userContent },
        ],
        max_tokens: 400,
        temperature: 0.7,
        response_format: { type: 'json_object' },
      });
      const content = response.choices[0]?.message?.content;
      if (content) {
        return JSON.parse(content);
      }
    } catch {
      // fall through to fallback
    }
  }

  return getFallbackMoodSummary(data);
}

export async function generateAstrologyReading(
  sunSign: string,
  readingDate: string
): Promise<{ content: string; reflectionPrompt: string }> {
  const client = getOpenAIClient();

  if (client) {
    try {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: ASTROLOGY_DAILY_PROMPT },
          {
            role: 'user',
            content: `Sun sign: ${sunSign}. Date: ${readingDate}. Generate a reflection for entertainment purposes.`,
          },
        ],
        max_tokens: 300,
        temperature: 0.8,
        response_format: { type: 'json_object' },
      });
      const content = response.choices[0]?.message?.content;
      if (content) {
        return JSON.parse(content);
      }
    } catch {
      // fall through
    }
  }

  return {
    content: `As a ${sunSign}, today invites gentle self-reflection. Consider what qualities you naturally bring to the world, and how you might nurture them with kindness.`,
    reflectionPrompt: 'What is one small way you can honor yourself today?',
  };
}

export async function generateUpliftingMessage(mood?: MoodLevel): Promise<string> {
  const client = getOpenAIClient();

  if (client) {
    try {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: UPLIFTING_MESSAGE_PROMPT },
          { role: 'user', content: mood ? `Mood context: ${mood}` : 'General uplifting message' },
        ],
        max_tokens: 150,
        temperature: 0.8,
      });
      const content = response.choices[0]?.message?.content;
      if (content) return content;
    } catch {
      // fall through
    }
  }

  return 'You are doing better than you think. Take a gentle breath, and know that this moment will pass.';
}

function getFallbackChatResponse(
  messages: ChatMessage[],
  options: Parameters<typeof buildSystemPrompt>[0],
  safetyMode: boolean
): string {
  if (safetyMode) {
    return "I'm truly glad you reached out. Please contact the 988 Suicide & Crisis Lifeline (call or text 988) or call 911 if you're in immediate danger. You deserve support, and you are not alone.";
  }

  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';

  const suggestions = [
    'Take three slow, deep breaths.',
    'Write down one thing you are grateful for today.',
    'Step outside for a few minutes of fresh air.',
  ];

  const name = options.name ? `${options.name}, ` : '';
  return `${name}thank you for sharing that with me. I hear you, and what you're feeling is valid.\n\nHere are a few gentle ideas that might help right now:\n• ${suggestions.join('\n• ')}\n\nWould you like to try a breathing exercise or talk more about what's on your mind?`;
}

function getFallbackMoodSummary(data: {
  mood: MoodLevel;
  energyLevel: number;
  stressLevel: number;
}): { summary: string; confirmationPrompt: string; suggestions: string[] } {
  const moodDescriptions: Record<MoodLevel, string> = {
    very_low: 'a challenging emotional space',
    low: 'somewhat low spirits',
    neutral: 'a steady, neutral place',
    good: 'a generally positive state',
    great: 'a wonderful, uplifted energy',
  };

  const energyNote = data.energyLevel <= 2 ? 'lower energy' : data.energyLevel >= 4 ? 'good energy' : 'moderate energy';
  const stressNote = data.stressLevel >= 4 ? 'elevated stress' : data.stressLevel <= 2 ? 'relatively calm' : 'some tension';

  return {
    summary: `It sounds like you may be in ${moodDescriptions[data.mood]}, with ${energyNote} and ${stressNote}.`,
    confirmationPrompt: `I may be sensing ${energyNote}. Does that feel accurate to you?`,
    suggestions: [
      'Take three slow, deep breaths.',
      'Drink a glass of water.',
      data.stressLevel >= 3 ? 'Try a grounding exercise: name 5 things you can see.' : 'Write one thing you are grateful for.',
    ],
  };
}

export function calculateSunSign(birthDate: string): string {
  const date = new Date(birthDate);
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const signs = [
    { sign: 'Capricorn', end: [1, 19] },
    { sign: 'Aquarius', end: [2, 18] },
    { sign: 'Pisces', end: [3, 20] },
    { sign: 'Aries', end: [4, 19] },
    { sign: 'Taurus', end: [5, 20] },
    { sign: 'Gemini', end: [6, 20] },
    { sign: 'Cancer', end: [7, 22] },
    { sign: 'Leo', end: [8, 22] },
    { sign: 'Virgo', end: [9, 22] },
    { sign: 'Libra', end: [10, 22] },
    { sign: 'Scorpio', end: [11, 21] },
    { sign: 'Sagittarius', end: [12, 21] },
    { sign: 'Capricorn', end: [12, 31] },
  ];

  for (const { sign, end } of signs) {
    if (month < end[0] || (month === end[0] && day <= end[1])) {
      return sign;
    }
  }
  return 'Capricorn';
}
