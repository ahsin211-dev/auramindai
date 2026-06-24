import { create } from 'zustand';
import type {
  Profile,
  UserPreferences,
  MoodCheckin,
  MoodLevel,
  ConversationMessage,
} from '@wellness/shared';
import { supabase } from '@/lib/supabase';
import { api } from '@/lib/api';

interface AuthState {
  session: { access_token: string; user: { id: string; email?: string } } | null;
  profile: Profile | null;
  preferences: UserPreferences | null;
  latestCheckin: MoodCheckin | null;
  greeting: string | null;
  isLoading: boolean;
  chatMessages: ConversationMessage[];
  chatSessionId: string | null;
  safetyTriggered: boolean;

  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  loadProfile: () => Promise<void>;
  setGreeting: (greeting: string | null) => void;
  addChatMessage: (message: ConversationMessage) => void;
  setChatSessionId: (id: string | null) => void;
  setSafetyTriggered: (triggered: boolean) => void;
  clearChat: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  profile: null,
  preferences: null,
  latestCheckin: null,
  greeting: null,
  isLoading: true,
  chatMessages: [],
  chatSessionId: null,
  safetyTriggered: false,

  initialize: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      set({ session: session as AuthState['session'] });

      if (session) {
        await get().loadProfile();
      }
    } finally {
      set({ isLoading: false });
    }

    supabase.auth.onAuthStateChange(async (_event, session) => {
      set({ session: session as AuthState['session'] });
      if (session) {
        await get().loadProfile();
      } else {
        set({ profile: null, preferences: null, latestCheckin: null });
      }
    });
  },

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await get().loadProfile();
  },

  signUp: async (email, password) => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({
      session: null,
      profile: null,
      preferences: null,
      latestCheckin: null,
      chatMessages: [],
      chatSessionId: null,
    });
  },

  loadProfile: async () => {
    try {
      const data = await api.getProfile() as {
        profile: Profile;
        preferences: UserPreferences;
        latestCheckin: MoodCheckin | null;
        greeting: string;
      };
      set({
        profile: data.profile,
        preferences: data.preferences,
        latestCheckin: data.latestCheckin,
        greeting: data.greeting,
      });
    } catch {
      // Profile may not exist yet during onboarding
    }
  },

  setGreeting: (greeting) => set({ greeting }),
  addChatMessage: (message) =>
    set((state) => ({ chatMessages: [...state.chatMessages, message] })),
  setChatSessionId: (id) => set({ chatSessionId: id }),
  setSafetyTriggered: (triggered) => set({ safetyTriggered: triggered }),
  clearChat: () => set({ chatMessages: [], chatSessionId: null, safetyTriggered: false }),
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
  updateData: (data) => set((state) => ({ data: { ...state.data, ...data } })),
  reset: () => set({ step: 0, data: {} }),
}));

interface MoodState {
  currentMood: MoodLevel | null;
  energyLevel: number;
  stressLevel: number;
  journalNote: string;
  setMood: (mood: MoodLevel) => void;
  setEnergy: (level: number) => void;
  setStress: (level: number) => void;
  setJournalNote: (note: string) => void;
  reset: () => void;
}

export const useMoodStore = create<MoodState>((set) => ({
  currentMood: null,
  energyLevel: 3,
  stressLevel: 3,
  journalNote: '',
  setMood: (mood) => set({ currentMood: mood }),
  setEnergy: (level) => set({ energyLevel: level }),
  setStress: (level) => set({ stressLevel: level }),
  setJournalNote: (note) => set({ journalNote: note }),
  reset: () => set({ currentMood: null, energyLevel: 3, stressLevel: 3, journalNote: '' }),
}));
