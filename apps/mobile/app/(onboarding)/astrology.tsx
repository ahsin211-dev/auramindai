import { useState } from 'react';
import { View, Text, TextInput, Switch, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ASTROLOGY_DISCLAIMER } from '@auramind/shared';
import { useOnboardingStore } from '@/store';
import { Button, ScreenContainer, Heading, Subtext, Card } from '@/components/ui';

export default function OnboardingAstrology() {
  const router = useRouter();
  const { data, updateData } = useOnboardingStore();
  const [enabled, setEnabled] = useState((data.astrologyEnabled as boolean) ?? false);
  const [birthDate, setBirthDate] = useState((data.birthDate as string) ?? '');
  const [birthTime, setBirthTime] = useState((data.birthTime as string) ?? '');
  const [birthCity, setBirthCity] = useState((data.birthCity as string) ?? '');

  function handleNext() {
    updateData({
      astrologyEnabled: enabled,
      birthDate: enabled ? birthDate : undefined,
      birthTime: enabled ? birthTime : undefined,
      birthCity: enabled ? birthCity : undefined,
    });
    router.push('/(onboarding)/consent');
  }

  return (
    <ScreenContainer>
      <ScrollView>
        <Heading>Astrology (optional)</Heading>
        <Subtext className="mb-4">Daily reflections for entertainment and personal reflection — not predictions.</Subtext>

        <View className="flex-row items-center justify-between mb-6">
          <Text className="text-aura-text text-base">Enable astrology insights</Text>
          <Switch value={enabled} onValueChange={setEnabled} trackColor={{ true: '#5b8a9a' }} />
        </View>

        {enabled && (
          <>
            <Text className="text-aura-textMuted mb-2">Birth date (YYYY-MM-DD)</Text>
            <TextInput
              className="bg-aura-surface rounded-2xl px-4 py-4 text-aura-text mb-4"
              placeholder="1990-06-15"
              placeholderTextColor="#9aa0a6"
              value={birthDate}
              onChangeText={setBirthDate}
            />
            <Text className="text-aura-textMuted mb-2">Birth time (optional)</Text>
            <TextInput
              className="bg-aura-surface rounded-2xl px-4 py-4 text-aura-text mb-4"
              placeholder="14:30"
              placeholderTextColor="#9aa0a6"
              value={birthTime}
              onChangeText={setBirthTime}
            />
            <Text className="text-aura-textMuted mb-2">Birth city</Text>
            <TextInput
              className="bg-aura-surface rounded-2xl px-4 py-4 text-aura-text mb-4"
              placeholder="New York"
              placeholderTextColor="#9aa0a6"
              value={birthCity}
              onChangeText={setBirthCity}
            />
          </>
        )}

        <Card className="mb-6">
          <Text className="text-aura-textMuted text-sm leading-5">{ASTROLOGY_DISCLAIMER}</Text>
        </Card>

        <Button title="Continue" onPress={handleNext} className="mb-8" />
      </ScrollView>
    </ScreenContainer>
  );
}
