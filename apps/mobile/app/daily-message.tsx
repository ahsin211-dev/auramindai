import { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { api } from '@/lib/api';
import { Card, CardTitle, CardDescription } from '@/components/Card';
import { Button } from '@/components/Button';

export default function DailyMessageScreen() {
  const [message, setMessage] = useState('');
  const [source, setSource] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const loadMessage = async () => {
    try {
      const result = await api.getUpliftingMessage() as { content: string; source: string };
      setMessage(result.content);
      setSource(result.source);
    } catch {
      setMessage('You are worthy of kindness — especially from yourself.');
      setSource('fallback');
    }
  };

  useEffect(() => {
    loadMessage();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMessage();
    setRefreshing(false);
  };

  return (
    <ScrollView
      className="flex-1 bg-wellness-bg p-6"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6b8f71" />}
    >
      <Text className="text-4xl text-center mb-6">🌸</Text>

      <Card className="mb-6">
        <CardTitle>Today&apos;s Message</CardTitle>
        <Text className="text-lg text-wellness-text leading-7 mt-2">{message}</Text>
        {source ? (
          <Text className="text-xs text-wellness-muted mt-4 capitalize">Source: {source}</Text>
        ) : null}
      </Card>

      <Card className="bg-wellness-secondary/20">
        <CardDescription>
          Pull down to refresh for a new message. These are meant to uplift and encourage —
          not to diagnose or treat any condition.
        </CardDescription>
      </Card>

      <Button title="Get Another Message" onPress={onRefresh} variant="outline" className="mt-6" />
    </ScrollView>
  );
}
