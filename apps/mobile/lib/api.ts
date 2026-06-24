import { API_ROUTES } from '@auramind/shared';
import { supabase } from './supabase';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data: { session } } = await supabase.auth.getSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }
  return headers;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error ?? `Request failed: ${response.status}`);
  }
  return data as T;
}

export const api = {
  getProfile: () => apiFetch<{ profile: unknown; preferences: unknown; astrologyProfile: unknown }>(API_ROUTES.profile),
  updateProfile: (body: unknown) =>
    apiFetch(API_ROUTES.profile, { method: 'PATCH', body: JSON.stringify(body) }),
  getPreferences: () => apiFetch<{ preferences: unknown }>(API_ROUTES.preferences),
  updatePreferences: (body: unknown) =>
    apiFetch(API_ROUTES.preferences, { method: 'PATCH', body: JSON.stringify(body) }),
  submitCheckin: (body: unknown) =>
    apiFetch(API_ROUTES.moodCheckin, { method: 'POST', body: JSON.stringify(body) }),
  getMoodSummary: (body: unknown) =>
    apiFetch(API_ROUTES.moodSummary, { method: 'POST', body: JSON.stringify(body) }),
  chat: (body: unknown) =>
    apiFetch<{ sessionId: string; message: string; safetyTriggered: boolean; suggestions?: string[] }>(
      API_ROUTES.chat,
      { method: 'POST', body: JSON.stringify(body) }
    ),
  getUpliftingMessage: (params?: { moodLevel?: number; category?: string }) => {
    const query = new URLSearchParams();
    if (params?.moodLevel) query.set('moodLevel', String(params.moodLevel));
    if (params?.category) query.set('category', params.category);
    const qs = query.toString();
    return apiFetch<{ message: unknown; greeting: string; category: string }>(
      `${API_ROUTES.upliftingMessage}${qs ? `?${qs}` : ''}`
    );
  },
  getSpiritualContent: (params?: { moodTag?: string; contentType?: string }) => {
    const query = new URLSearchParams();
    if (params?.moodTag) query.set('moodTag', params.moodTag);
    if (params?.contentType) query.set('contentType', params.contentType);
    const qs = query.toString();
    return apiFetch<{ content: unknown }>(`${API_ROUTES.spiritual}${qs ? `?${qs}` : ''}`);
  },
  getAstrologyDaily: (date?: string) =>
    apiFetch<{ reading: unknown; disclaimer: string }>(API_ROUTES.astrologyDaily, {
      method: 'POST',
      body: JSON.stringify({ date }),
    }),
  submitCameraSession: (body: unknown) =>
    apiFetch(API_ROUTES.cameraSession, { method: 'POST', body: JSON.stringify(body) }),
  reportSafety: (body: unknown) =>
    apiFetch(API_ROUTES.safetyReport, { method: 'POST', body: JSON.stringify(body) }),
  scheduleNotification: (body: unknown) =>
    apiFetch(API_ROUTES.notificationsSchedule, { method: 'POST', body: JSON.stringify(body) }),
  sendSensorEvent: (body: unknown) =>
    apiFetch<{ event: unknown; greeting: string | null; triggeredGreeting: boolean }>(
      API_ROUTES.sensorEvent,
      { method: 'POST', body: JSON.stringify(body) }
    ),
};
