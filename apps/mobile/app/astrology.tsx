import { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { api } from '@/lib/api';
import { Card, CardTitle, CardDescription } from '@/components/Card';

export default function AstrologyScreen() {
  const [reading, setReading] = useState<{
    content: string;
    reflection_prompt: string | null;
    reading_date: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAstrologyDaily()
      .then((result) => {
        const data = result as { reading: typeof reading };
        setReading(data.reading);
      })
      .catch(() => setReading(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View className="flex-1 bg-wellness-bg justify-center items-center">
        <Text className="text-wellness-muted">Reading the stars...</Text>
      </View>
    );
  }

  if (!reading) {
    return (
      <View className="flex-1 bg-wellness-bg justify-center p-8">
        <Text className="text-wellness-muted text-center">
          Astrology profile not found. Enable astrology in Settings and add your birth details.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-6">
      <Text className="text-4xl text-center mb-4">✨</Text>
      <Text className="text-xs text-wellness-muted text-center mb-6 italic">
        For reflection and entertainment only — not fact or diagnosis
      </Text>

      <Card className="mb-4">
        <CardTitle>Daily Reflection</CardTitle>
        <Text className="text-wellness-text leading-6 mt-2">{reading.content}</Text>
      </Card>

      {reading.reflection_prompt && (
        <Card className="bg-wellness-secondary/20">
          <CardTitle>Reflection Prompt</CardTitle>
          <CardDescription>{reading.reflection_prompt}</CardDescription>
        </Card>
      )}
    </ScrollView>
  );
}
