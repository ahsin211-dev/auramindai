import { useState } from 'react';
import { TextInput, ScrollView, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import {
  WELLNESS_GOAL_LABELS,
  TONE_LABELS,
  SPIRITUAL_LABELS,
  type WellnessGoal,
  type PreferredTone,
  type SpiritualPreference,
  type AgeRange,
} from '@auramind/shared';
import { useOnboardingStore } from '@/store';
import { Button, ScreenContainer, Heading, Subtext } from '@/components/ui';
import { cn } from '@/lib/utils';

const AGE_RANGES: AgeRange[] = ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'];
const GOALS = Object.keys(WELLNESS_GOAL_LABELS) as WellnessGoal[];
const TONES = Object.keys(TONE_LABELS) as PreferredTone[];
const SPIRITUAL = Object.keys(SPIRITUAL_LABELS) as SpiritualPreference[];

export default function OnboardingProfile() {
  const router = useRouter();
  const { data, updateData } = useOnboardingStore();
  const [fullName, setFullName] = useState((data.fullName as string) ?? '');
  const [ageRange, setAgeRange] = useState<AgeRange>((data.ageRange as AgeRange) ?? '25-34');
  const [goals, setGoals] = useState<WellnessGoal[]>((data.wellnessGoals as WellnessGoal[]) ?? []);
  const [tone, setTone] = useState<PreferredTone>((data.preferredTone as PreferredTone) ?? 'warm');
  const [spiritual, setSpiritual] = useState<SpiritualPreference>(
    (data.spiritualPreference as SpiritualPreference) ?? 'none'
  );

  function toggleGoal(g: WellnessGoal) {
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  }

  function handleNext() {
    updateData({
      fullName,
      ageRange,
      wellnessGoals: goals,
      preferredTone: tone,
      spiritualPreference: spiritual,
      spiritualEnabled: spiritual !== 'none',
    });
    router.push('/(onboarding)/astrology');
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Heading>Tell us about you</Heading>
        <Subtext className="mb-6">This helps personalize your experience.</Subtext>

        <Text className="text-aura-textMuted mb-2">Your name</Text>
        <TextInput
          className="bg-aura-surface rounded-2xl px-4 py-4 text-aura-text mb-4"
          placeholder="Name"
          placeholderTextColor="#9aa0a6"
          value={fullName}
          onChangeText={setFullName}
        />

        <Text className="text-aura-textMuted mb-2">Age range</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          {AGE_RANGES.map((a) => (
            <Pressable
              key={a}
              onPress={() => setAgeRange(a)}
              className={cn('px-4 py-2 rounded-full mr-2', ageRange === a ? 'bg-aura-primary' : 'bg-aura-surface')}
            >
              <Text className="text-aura-text">{a}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text className="text-aura-textMuted mb-2">Wellness goals</Text>
        {GOALS.map((g) => (
          <Pressable
            key={g}
            onPress={() => toggleGoal(g)}
            className={cn(
              'p-3 rounded-xl mb-2',
              goals.includes(g) ? 'bg-aura-primary/30 border border-aura-primary' : 'bg-aura-surface'
            )}
          >
            <Text className="text-aura-text">{WELLNESS_GOAL_LABELS[g]}</Text>
          </Pressable>
        ))}

        <Text className="text-aura-textMuted mb-2 mt-4">Preferred tone</Text>
        {TONES.map((t) => (
          <Pressable
            key={t}
            onPress={() => setTone(t)}
            className={cn('p-3 rounded-xl mb-2', tone === t ? 'bg-aura-primary/30' : 'bg-aura-surface')}
          >
            <Text className="text-aura-text">{TONE_LABELS[t]}</Text>
          </Pressable>
        ))}

        <Text className="text-aura-textMuted mb-2 mt-4">Spiritual preference</Text>
        {SPIRITUAL.map((s) => (
          <Pressable
            key={s}
            onPress={() => setSpiritual(s)}
            className={cn('p-3 rounded-xl mb-2', spiritual === s ? 'bg-aura-primary/30' : 'bg-aura-surface')}
          >
            <Text className="text-aura-text">{SPIRITUAL_LABELS[s]}</Text>
          </Pressable>
        ))}

        <Button title="Continue" onPress={handleNext} className="mt-6 mb-8" disabled={!fullName || goals.length === 0} />
      </ScrollView>
    </ScreenContainer>
  );
}
