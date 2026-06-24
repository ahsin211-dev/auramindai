import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useOnboardingStore } from '@/store';
import { Button } from '@/components/Button';
import {
  SPIRITUAL_PREFERENCE_LABELS,
  type PreferredTone,
  type SpiritualPreference,
} from '@wellness/shared';

const TONES: PreferredTone[] = ['warm', 'calm', 'encouraging', 'gentle', 'playful'];
const TRADITIONS = Object.entries(SPIRITUAL_PREFERENCE_LABELS) as [SpiritualPreference, string][];

export default function PreferencesScreen() {
  const { updateData } = useOnboardingStore();
  const [tone, setTone] = useState<PreferredTone>('warm');
  const [spiritual, setSpiritual] = useState<SpiritualPreference>('none');
  const [astrologyEnabled, setAstrologyEnabled] = useState(false);

  const handleNext = () => {
    updateData({
      preferredTone: tone,
      spiritualPreference: spiritual,
      astrologyEnabled,
    });
    if (astrologyEnabled) {
      router.push('/(onboarding)/astrology');
    } else {
      router.push('/(onboarding)/consent');
    }
  };

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-8">
      <Text className="text-2xl font-light text-wellness-primary mb-2">Your Preferences</Text>
      <Text className="text-wellness-muted mb-8">Customize how AuraWell supports you</Text>

      <Text className="text-sm font-medium text-wellness-text mb-3">Preferred Tone</Text>
      <View className="flex-row flex-wrap gap-2 mb-6">
        {TONES.map((t) => (
          <View
            key={t}
            className={`px-4 py-2 rounded-full border capitalize ${
              tone === t ? 'bg-wellness-primary border-wellness-primary' : 'bg-white border-wellness-border'
            }`}
            onTouchEnd={() => setTone(t)}
          >
            <Text className={tone === t ? 'text-white' : 'text-wellness-text'}>{t}</Text>
          </View>
        ))}
      </View>

      <Text className="text-sm font-medium text-wellness-text mb-3">Spiritual Preference</Text>
      <View className="gap-2 mb-6">
        {TRADITIONS.map(([value, label]) => (
          <View
            key={value}
            className={`p-3 rounded-2xl border ${
              spiritual === value ? 'bg-wellness-secondary/30 border-wellness-primary' : 'bg-white border-wellness-border'
            }`}
            onTouchEnd={() => setSpiritual(value)}
          >
            <Text className="text-wellness-text">{label}</Text>
          </View>
        ))}
      </View>

      <View
        className={`p-4 rounded-2xl border mb-8 ${
          astrologyEnabled ? 'bg-wellness-secondary/30 border-wellness-primary' : 'bg-white border-wellness-border'
        }`}
        onTouchEnd={() => setAstrologyEnabled(!astrologyEnabled)}
      >
        <Text className="text-wellness-text font-medium">Enable Astrology Insights</Text>
        <Text className="text-xs text-wellness-muted mt-1">
          For reflection and entertainment only — not fact or diagnosis
        </Text>
      </View>

      <Button title="Continue" onPress={handleNext} />
    </ScrollView>
  );
}
