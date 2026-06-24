import { API_ROUTES } from '@wellness/shared';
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

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error ?? `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  getProfile: () => apiRequest(API_ROUTES.USER_PROFILE),

  updatePreferences: (data: Record<string, unknown>) =>
    apiRequest(API_ROUTES.USER_PREFERENCES, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  completeOnboarding: (data: Record<string, unknown>) =>
    apiRequest(API_ROUTES.USER_PREFERENCES, {
      method: 'PATCH',
      body: JSON.stringify({ ...data, completeOnboarding: true }),
    }),

  submitMoodCheckin: (data: Record<string, unknown>) =>
    apiRequest(API_ROUTES.MOOD_CHECKIN, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMoodSummary: (data: Record<string, unknown>) =>
    apiRequest(API_ROUTES.AI_MOOD_SUMMARY, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  sendChatMessage: (data: Record<string, unknown>) =>
    apiRequest(API_ROUTES.AI_CHAT, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getUpliftingMessage: (params?: { mood?: string; timeOfDay?: string }) => {
    const query = new URLSearchParams();
    if (params?.mood) query.set('mood', params.mood);
    if (params?.timeOfDay) query.set('timeOfDay', params.timeOfDay);
    const qs = query.toString();
    return apiRequest(`${API_ROUTES.UPLIFTING_MESSAGE}${qs ? `?${qs}` : ''}`);
  },

  getSpiritualContent: (params?: { mood?: string; contentType?: string }) => {
    const query = new URLSearchParams();
    if (params?.mood) query.set('mood', params.mood);
    if (params?.contentType) query.set('contentType', params.contentType);
    const qs = query.toString();
    return apiRequest(`${API_ROUTES.SPIRITUAL_CONTENT}${qs ? `?${qs}` : ''}`);
  },

  getAstrologyDaily: (readingDate?: string) =>
    apiRequest(API_ROUTES.ASTROLOGY_DAILY, {
      method: 'POST',
      body: JSON.stringify({ readingDate }),
    }),

  createCameraSession: (data?: Record<string, unknown>) =>
    apiRequest(API_ROUTES.CAMERA_SESSION, {
      method: 'POST',
      body: JSON.stringify(data ?? {}),
    }),

  reportSafety: (data: Record<string, unknown>) =>
    apiRequest(API_ROUTES.SAFETY_REPORT, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  scheduleNotification: (data: Record<string, unknown>) =>
    apiRequest(API_ROUTES.NOTIFICATIONS_SCHEDULE, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  sendSensorEvent: (data: Record<string, unknown>) =>
    apiRequest(API_ROUTES.SENSOR_EVENT, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
