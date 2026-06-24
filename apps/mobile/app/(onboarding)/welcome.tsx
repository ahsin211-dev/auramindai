import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@/components/Button';

export default function WelcomeScreen() {
  return (
    <View className="flex-1 bg-wellness-bg justify-center p-8">
      <Text className="text-5xl text-center mb-4">🌿</Text>
      <Text className="text-3xl font-light text-wellness-primary text-center mb-4">
        Welcome to AuraWell
      </Text>
      <Text className="text-wellness-muted text-center leading-6 mb-10">
        A gentle space for mood check-ins, uplifting messages, and supportive conversations.
        We&apos;re here to walk alongside you — not to diagnose or treat.
      </Text>
      <Button title="Let's Get Started" onPress={() => router.push('/(onboarding)/profile')} />
    </View>
  );
}
