import { useEffect, useState } from 'react';
import { Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useMoodStore } from '@/store';
import { api } from '@/lib/api';
import { ScreenContainer, Heading, Card } from '@/components/ui';

export default function SpiritualScreen() {
  const router = useRouter();
  const { lastCheckin } = useMoodStore();
  const [content, setContent] = useState<{ title?: string; body?: string; content_type?: string } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const moodTag = lastCheckin && lastCheckin.moodLevel <= 2 ? 'low_mood' : lastCheckin && lastCheckin.stressLevel > 60 ? 'stress' : undefined;
    api
      .getSpiritualContent({ moodTag })
      .then((data) => setContent(data.content as typeof content))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} className="mb-4">
        <Text className="text-aura-primaryLight">← Back</Text>
      </Pressable>
      <Heading>Spiritual guidance</Heading>
      <Text className="text-aura-textMuted mb-4">Matched to your preferences and mood</Text>

      <ScrollView>
        {error ? (
          <Card><Text className="text-aura-textMuted">{error}</Text></Card>
        ) : content ? (
          <Card className="mb-4">
            <Text className="text-aura-accent text-sm mb-2 uppercase">{content.content_type}</Text>
            <Text className="text-aura-text text-xl mb-4 font-light">{content.title}</Text>
            <Text className="text-aura-text leading-7">{content.body}</Text>
          </Card>
        ) : (
          <Text className="text-aura-textMuted">Loading...</Text>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
