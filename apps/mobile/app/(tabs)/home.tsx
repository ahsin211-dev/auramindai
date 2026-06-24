import { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { Card, CardTitle, CardDescription } from '@/components/Card';
import { Button } from '@/components/Button';
import { MOOD_LABELS } from '@wellness/shared';
import { startMotionListener } from '@/lib/sensors';

export default function HomeScreen() {
  const { profile, preferences, latestCheckin, greeting, setGreeting, loadProfile } = useAuthStore();
  const [upliftingMessage, setUpliftingMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadHomeData();
    const cleanup = () => startMotionListener(setGreeting);
    cleanup();
  }, []);

  const loadHomeData = async () => {
    try {
      const msg = await api.getUpliftingMessage({
        mood: latestCheckin?.mood,
      }) as { content: string };
      setUpliftingMessage(msg.content);
    } catch {
      setUpliftingMessage('You are doing better than you think. Take a gentle breath.');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    await loadHomeData();
    setRefreshing(false);
  };

  return (
    <ScrollView
      className="flex-1 bg-wellness-bg"
      contentContainerClassName="p-6 pb-10"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6b8f71" />}
    >
      <Text className="text-2xl font-light text-wellness-primary mb-1">
        {greeting ?? `Hello, ${profile?.name ?? 'friend'}`}
      </Text>
      <Text className="text-wellness-muted mb-6">How are you feeling today?</Text>

      {latestCheckin && (
        <Card className="mb-4">
          <CardTitle>Today&apos;s Mood</CardTitle>
          <Text className="text-3xl mb-1">
            {latestCheckin.mood === 'great' ? '😊' :
             latestCheckin.mood === 'good' ? '🙂' :
             latestCheckin.mood === 'neutral' ? '😐' :
             latestCheckin.mood === 'low' ? '😕' : '😔'}
          </Text>
          <CardDescription>
            {MOOD_LABELS[latestCheckin.mood]} · Energy {latestCheckin.energy_level}/5 · Stress {latestCheckin.stress_level}/5
          </CardDescription>
        </Card>
      )}

      <View className="flex-row gap-3 mb-4">
        <View className="flex-1">
          <Button title="Mood Check-In" onPress={() => router.push('/mood-checkin')} />
        </View>
        <View className="flex-1">
          <Button
            title="Camera Scan"
            variant="outline"
            onPress={() => router.push('/camera-scan')}
            disabled={!preferences?.camera_consent}
          />
        </View>
      </View>

      <Button
        title="Start AI Conversation"
        variant="secondary"
        onPress={() => router.push('/chat')}
        className="mb-4"
      />

      {upliftingMessage ? (
        <Card className="mb-4 bg-wellness-secondary/20">
          <CardTitle>Daily Uplift</CardTitle>
          <CardDescription>{upliftingMessage}</CardDescription>
          <Button
            title="View More"
            variant="outline"
            onPress={() => router.push('/daily-message')}
            className="mt-3"
          />
        </Card>
      ) : null}

      <View className="flex-row gap-3 mb-4">
        {preferences?.astrology_enabled && (
          <View className="flex-1">
            <Card className="items-center py-4" onTouchEnd={() => router.push('/astrology')}>
              <Text className="text-2xl mb-1">✨</Text>
              <Text className="text-sm text-wellness-text font-medium">Astrology</Text>
            </Card>
          </View>
        )}
        {preferences?.spiritual_enabled && (
          <View className="flex-1">
            <Card className="items-center py-4" onTouchEnd={() => router.push('/spiritual')}>
              <Text className="text-2xl mb-1">🙏</Text>
              <Text className="text-sm text-wellness-text font-medium">Spiritual</Text>
            </Card>
          </View>
        )}
        <View className="flex-1">
          <Card className="items-center py-4" onTouchEnd={() => router.push('/journal')}>
            <Text className="text-2xl mb-1">📔</Text>
            <Text className="text-sm text-wellness-text font-medium">Journal</Text>
          </Card>
        </View>
      </View>

      <Card className="bg-amber-50 border-amber-200" onTouchEnd={() => router.push('/crisis')}>
        <Text className="text-sm text-amber-800">
          Need immediate support? <Text className="font-semibold">Crisis resources →</Text>
        </Text>
      </Card>
    </ScrollView>
  );
}
