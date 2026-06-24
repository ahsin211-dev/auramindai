import { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store';
import { Card, CardTitle, CardDescription } from '@/components/Card';

export default function SpiritualScreen() {
  const { latestCheckin } = useAuthStore();
  const [content, setContent] = useState<{
    title: string;
    content: string;
    content_type: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSpiritualContent({ mood: latestCheckin?.mood })
      .then((result) => setContent(result as typeof content))
      .catch(() => setContent(null))
      .finally(() => setLoading(false));
  }, [latestCheckin?.mood]);

  if (loading) {
    return (
      <View className="flex-1 bg-wellness-bg justify-center items-center">
        <Text className="text-wellness-muted">Finding guidance...</Text>
      </View>
    );
  }

  if (!content) {
    return (
      <View className="flex-1 bg-wellness-bg justify-center p-8">
        <Text className="text-wellness-muted text-center">
          Spiritual content is not enabled or no content is available for your preferences.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-6">
      <Text className="text-4xl text-center mb-6">🙏</Text>

      <Card>
        <Text className="text-xs text-wellness-primary uppercase tracking-wide mb-2 capitalize">
          {content.content_type}
        </Text>
        <CardTitle>{content.title}</CardTitle>
        <Text className="text-wellness-text leading-7 mt-3 italic">{content.content}</Text>
      </Card>

      <Card className="mt-4 bg-wellness-secondary/20">
        <CardDescription>
          This content is offered gently based on your preferences. You can disable spiritual
          content anytime in Settings.
        </CardDescription>
      </Card>
    </ScrollView>
  );
}
