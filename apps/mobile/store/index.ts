import { create } from 'zustand';
import type { MoodLevel, UserPreferences, Profile } from '@auramind/shared';
import { supabase } from '@/lib/supabase';
import { api } from '@/lib/api';

interface AuthState {
  session: unknown | null;
  profile: Profile | null;
  preferences: UserPreferences | null;
  isLoading: boolean;
  setSession: (session: unknown | null) => void;
  loadUserData: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  profile: null,
  preferences: null,
  isLoading: true,
  setSession: (session) => set({ session }),
  loadUserData: async () => {
    try {
      const data = await api.getProfile();
      set({
        profile: data.profile as Profile,
        preferences: data.preferences as UserPreferences,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, profile: null, preferences: null });
  },
}));

interface MoodState {
  lastCheckin: {
    moodLevel: MoodLevel;
    energyLevel: number;
    stressLevel: number;
    journalNote?: string;
  } | null;
  setLastCheckin: (checkin: MoodState['lastCheckin']) => void;
}

export const useMoodStore = create<MoodState>((set) => ({
  lastCheckin: null,
  setLastCheckin: (checkin) => set({ lastCheckin: checkin }),
}));

interface ChatState {
  sessionId: string | null;
  messages: { role: 'user' | 'assistant'; content: string; safetyFlagged?: boolean }[];
  addMessage: (msg: ChatState['messages'][0]) => void;
  setSessionId: (id: string) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  sessionId: null,
  messages: [],
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setSessionId: (id) => set({ sessionId: id }),
  clearChat: () => set({ sessionId: null, messages: [] }),
}));

interface OnboardingState {
  step: number;
  data: Record<string, unknown>;
  setStep: (step: number) => void;
  updateData: (data: Record<string, unknown>) => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  step: 0,
  data: {},
  setStep: (step) => set({ step }),
  updateData: (data) => set((s) => ({ data: { ...s.data, ...data } })),
  reset: () => set({ step: 0, data: {} }),
}));
