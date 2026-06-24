import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { MOOD_LABELS } from '@auramind/shared';
import { useAuthStore, useMoodStore } from '@/store';
import { api } from '@/lib/api';
import { Button, ScreenContainer, Card, Heading, Subtext } from '@/components/ui';

export default function HomeScreen() {
  const router = useRouter();
  const { profile, preferences } = useAuthStore();
  const { lastCheckin } = useMoodStore();
  const [greeting, setGreeting] = useState('');
  const [dailyMessage, setDailyMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  async function loadHomeData() {
    try {
      const data = await api.getUpliftingMessage({
        moodLevel: lastCheckin?.moodLevel,
      });
      setGreeting(data.greeting);
      const msg = data.message as { body?: string; title?: string };
      setDailyMessage(msg.body ?? '');
    } catch {
      setGreeting(`Hello, ${profile?.full_name ?? 'friend'}. Welcome back.`);
      setDailyMessage('Take a gentle breath. You are exactly where you need to be.');
    }
  }

  useEffect(() => {
    loadHomeData();
  }, [lastCheckin]);

  async function onRefresh() {
    setRefreshing(true);
    await loadHomeData();
    setRefreshing(false);
  }

  return (
    <ScreenContainer>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#5b8a9a" />}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-aura-primaryLight text-lg mb-1">{getTimeGreeting()}</Text>
        <Heading>{greeting || `Hello, ${profile?.full_name ?? 'friend'}`}</Heading>

        {lastCheckin && (
          <Card className="mt-4 mb-4">
            <Text className="text-aura-textMuted text-sm mb-1">Today's mood</Text>
            <Text className="text-aura-text text-xl">{MOOD_LABELS[lastCheckin.moodLevel]}</Text>
            <Text className="text-aura-textMuted text-sm mt-2">
              Energy {lastCheckin.energyLevel}% · Stress {lastCheckin.stressLevel}%
            </Text>
          </Card>
        )}

        <Card className="mb-4">
          <Text className="text-aura-accent text-sm mb-2">Daily message</Text>
          <Text className="text-aura-text leading-6">{dailyMessage}</Text>
        </Card>

        <View className="gap-3 mb-4">
          <Button title="Start mood check-in" onPress={() => router.push('/checkin')} />
          <Button title="Start AI conversation" variant="secondary" onPress={() => router.push('/chat')} />
          <Button title="Camera mood scan" variant="secondary" onPress={() => router.push('/camera-scan')} />
        </View>

        <View className="flex-row gap-3 mb-8">
          {preferences?.astrology_enabled && (
            <QuickLink title="Astrology" onPress={() => router.push('/astrology')} />
          )}
          {preferences?.spiritual_enabled && (
            <QuickLink title="Spiritual" onPress={() => router.push('/spiritual')} />
          )}
          <QuickLink title="Journal" onPress={() => router.push('/journal')} />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function QuickLink({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="flex-1 bg-aura-surface rounded-2xl p-4 items-center">
      <Text className="text-aura-primaryLight">{title}</Text>
    </Pressable>
  );
}

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Good night';
}
