import { useState } from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useOnboardingStore } from '@/store';
import { Button } from '@/components/Button';

export default function AstrologyScreen() {
  const { updateData } = useOnboardingStore();
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [birthCity, setBirthCity] = useState('');

  const handleNext = () => {
    updateData({ birthDate, birthTime, birthCity });
    router.push('/(onboarding)/consent');
  };

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-8">
      <Text className="text-2xl font-light text-wellness-primary mb-2">Birth Profile</Text>
      <Text className="text-wellness-muted mb-2">
        For gentle daily reflections — entertainment only
      </Text>
      <Text className="text-xs text-wellness-muted mb-8 italic">
        Not intended as fact, prediction, or diagnosis
      </Text>

      <Text className="text-sm font-medium text-wellness-text mb-2">Birth Date</Text>
      <TextInput
        className="bg-white border border-wellness-border rounded-2xl px-4 py-4 mb-4 text-wellness-text"
        placeholder="YYYY-MM-DD"
        value={birthDate}
        onChangeText={setBirthDate}
      />

      <Text className="text-sm font-medium text-wellness-text mb-2">Birth Time (optional)</Text>
      <TextInput
        className="bg-white border border-wellness-border rounded-2xl px-4 py-4 mb-4 text-wellness-text"
        placeholder="HH:MM"
        value={birthTime}
        onChangeText={setBirthTime}
      />

      <Text className="text-sm font-medium text-wellness-text mb-2">Birth City</Text>
      <TextInput
        className="bg-white border border-wellness-border rounded-2xl px-4 py-4 mb-8 text-wellness-text"
        placeholder="City, Country"
        value={birthCity}
        onChangeText={setBirthCity}
      />

      <Button title="Continue" onPress={handleNext} disabled={!birthDate || !birthCity} />
    </ScrollView>
  );
}
