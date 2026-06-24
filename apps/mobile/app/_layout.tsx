import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import '../global.css';
import { useAuthStore } from '@/store';
import { LoadingScreen } from '@/components/LoadingScreen';

export default function RootLayout() {
  const { initialize, isLoading } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return <LoadingScreen message="Awakening your wellness space..." />;
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#f8f6f3' } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="mood-checkin" options={{ presentation: 'modal', headerShown: true, title: 'Mood Check-In' }} />
        <Stack.Screen name="camera-scan" options={{ presentation: 'modal', headerShown: true, title: 'Camera Scan' }} />
        <Stack.Screen name="chat" options={{ presentation: 'modal', headerShown: true, title: 'AI Chat' }} />
        <Stack.Screen name="daily-message" options={{ presentation: 'modal', headerShown: true, title: 'Daily Message' }} />
        <Stack.Screen name="astrology" options={{ presentation: 'modal', headerShown: true, title: 'Astrology' }} />
        <Stack.Screen name="spiritual" options={{ presentation: 'modal', headerShown: true, title: 'Spiritual Guidance' }} />
        <Stack.Screen name="journal" options={{ headerShown: true, title: 'Journal & History' }} />
        <Stack.Screen name="privacy" options={{ headerShown: true, title: 'Privacy Controls' }} />
        <Stack.Screen name="crisis" options={{ headerShown: true, title: 'Crisis Support' }} />
      </Stack>
    </>
  );
}
