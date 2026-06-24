import { useEffect, useState } from 'react';
import { Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { Button, ScreenContainer, Heading, Card } from '@/components/ui';

export default function DailyMessageScreen() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    api.getUpliftingMessage().then((data) => {
      setGreeting(data.greeting);
      const msg = data.message as { body?: string };
      setMessage(msg.body ?? '');
    });
  }, []);

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} className="mb-4">
        <Text className="text-aura-primaryLight">← Back</Text>
      </Pressable>
      <Heading>Daily message</Heading>
      <Card className="mt-4 mb-6">
        <Text className="text-aura-accent text-sm mb-3">{greeting}</Text>
        <Text className="text-aura-text text-lg leading-7">{message}</Text>
      </Card>
      <Button title="Close" onPress={() => router.back()} />
    </ScreenContainer>
  );
}
