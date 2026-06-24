import '../global.css';
import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '@/store';
import { supabase } from '@/lib/supabase';
import { api } from '@/lib/api';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { session, setSession, loadUserData, profile, isLoading } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      if (s) loadUserData();
      else useAuthStore.setState({ isLoading: false });
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (s) loadUserData();
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isLoading) return;
    SplashScreen.hideAsync();

    const inAuth = segments[0] === '(auth)';
    const inOnboarding = segments[0] === '(onboarding)';

    if (!session && !inAuth) {
      router.replace('/(auth)/login');
    } else if (session && !profile?.onboarding_completed && !inOnboarding) {
      router.replace('/(onboarding)/welcome');
    } else if (session && profile?.onboarding_completed && (inAuth || inOnboarding)) {
      router.replace('/(tabs)/home');
    }
  }, [session, profile, isLoading, segments]);

  useEffect(() => {
    if (session && profile?.onboarding_completed) {
      api.sendSensorEvent({ eventType: 'app_open', payload: {}, triggeredGreeting: false }).catch(() => {});
    }
  }, [session, profile?.onboarding_completed]);

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0f1419' } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="checkin" options={{ presentation: 'modal' }} />
        <Stack.Screen name="camera-scan" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="chat" options={{ presentation: 'modal' }} />
        <Stack.Screen name="daily-message" options={{ presentation: 'modal' }} />
        <Stack.Screen name="astrology" options={{ presentation: 'modal' }} />
        <Stack.Screen name="spiritual" options={{ presentation: 'modal' }} />
        <Stack.Screen name="crisis" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="privacy" options={{ presentation: 'modal' }} />
        <Stack.Screen name="journal" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}
