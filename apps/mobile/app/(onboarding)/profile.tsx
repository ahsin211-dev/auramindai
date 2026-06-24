import { useState } from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useOnboardingStore } from '@/store';
import { Button } from '@/components/Button';
import type { AgeRange } from '@wellness/shared';

const AGE_RANGES: { value: AgeRange; label: string }[] = [
  { value: 'under_18', label: 'Under 18' },
  { value: '18_24', label: '18-24' },
  { value: '25_34', label: '25-34' },
  { value: '35_44', label: '35-44' },
  { value: '45_54', label: '45-54' },
  { value: '55_plus', label: '55+' },
];

export default function ProfileScreen() {
  const { updateData } = useOnboardingStore();
  const [name, setName] = useState('');
  const [ageRange, setAgeRange] = useState<AgeRange | null>(null);

  const handleNext = () => {
    if (!name.trim() || !ageRange) return;
    updateData({
      name: name.trim(),
      ageRange,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    router.push('/(onboarding)/goals');
  };

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-8">
      <Text className="text-2xl font-light text-wellness-primary mb-2">About You</Text>
      <Text className="text-wellness-muted mb-8">Help us personalize your experience</Text>

      <Text className="text-sm font-medium text-wellness-text mb-2">Your Name</Text>
      <TextInput
        className="bg-white border border-wellness-border rounded-2xl px-4 py-4 mb-6 text-wellness-text"
        placeholder="What should we call you?"
        value={name}
        onChangeText={setName}
      />

      <Text className="text-sm font-medium text-wellness-text mb-3">Age Range</Text>
      <View className="flex-row flex-wrap gap-2 mb-8">
        {AGE_RANGES.map((range) => (
          <View
            key={range.value}
            className={`px-4 py-3 rounded-2xl border ${
              ageRange === range.value
                ? 'bg-wellness-primary border-wellness-primary'
                : 'bg-white border-wellness-border'
            }`}
            onTouchEnd={() => setAgeRange(range.value)}
          >
            <Text className={ageRange === range.value ? 'text-white' : 'text-wellness-text'}>
              {range.label}
            </Text>
          </View>
        ))}
      </View>

      <Button title="Continue" onPress={handleNext} disabled={!name.trim() || !ageRange} />
    </ScrollView>
  );
}
