import { Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { MOOD_LABELS } from '@auramind/shared';
import { useMoodStore } from '@/store';
import { ScreenContainer, Heading, Card } from '@/components/ui';

export default function JournalScreen() {
  const router = useRouter();
  const { lastCheckin } = useMoodStore();

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} className="mb-4">
        <Text className="text-aura-primaryLight">← Back</Text>
      </Pressable>
      <Heading>Journal & history</Heading>
      <Text className="text-aura-textMuted mb-6">Your recent wellness check-ins</Text>

      <ScrollView>
        {lastCheckin ? (
          <Card className="mb-4">
            <Text className="text-aura-textMuted text-sm mb-2">Most recent check-in</Text>
            <Text className="text-aura-text text-lg mb-2">Mood: {MOOD_LABELS[lastCheckin.moodLevel]}</Text>
            <Text className="text-aura-textMuted">
              Energy {lastCheckin.energyLevel}% · Stress {lastCheckin.stressLevel}%
            </Text>
            {lastCheckin.journalNote && (
              <Text className="text-aura-text mt-4 leading-6">{lastCheckin.journalNote}</Text>
            )}
          </Card>
        ) : (
          <Card>
            <Text className="text-aura-textMuted">No check-ins yet. Start with a mood check-in from Home.</Text>
          </Card>
        )}

        <Text className="text-aura-textMuted text-xs mt-4">
          Full history is stored securely in Supabase. Connect to the backend to load past entries.
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}
