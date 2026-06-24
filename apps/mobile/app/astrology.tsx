import { useEffect, useState } from 'react';
import { Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ASTROLOGY_DISCLAIMER } from '@auramind/shared';
import { api } from '@/lib/api';
import { ScreenContainer, Heading, Card } from '@/components/ui';

export default function AstrologyScreen() {
  const router = useRouter();
  const [reading, setReading] = useState<{ reflection?: string; sun_sign?: string } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getAstrologyDaily()
      .then((data) => {
        const r = data.reading as { reflection?: string; sun_sign?: string };
        setReading(r);
      })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} className="mb-4">
        <Text className="text-aura-primaryLight">← Back</Text>
      </Pressable>
      <Heading>Astrology reflection</Heading>

      <ScrollView className="mt-4">
        {error ? (
          <Card>
            <Text className="text-aura-textMuted">{error}</Text>
          </Card>
        ) : reading ? (
          <>
            {reading.sun_sign && (
              <Text className="text-aura-accent mb-4">☉ {reading.sun_sign}</Text>
            )}
            <Card className="mb-4">
              <Text className="text-aura-text leading-7 text-base">{reading.reflection}</Text>
            </Card>
          </>
        ) : (
          <Text className="text-aura-textMuted">Loading your reflection...</Text>
        )}

        <Card>
          <Text className="text-aura-textMuted text-sm leading-5">{ASTROLOGY_DISCLAIMER}</Text>
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}
