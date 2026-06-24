import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useOnboardingStore } from '@/store';
import { Button } from '@/components/Button';
import { WELLNESS_GOAL_LABELS, type WellnessGoal } from '@wellness/shared';

const GOALS = Object.entries(WELLNESS_GOAL_LABELS) as [WellnessGoal, string][];

export default function GoalsScreen() {
  const { updateData } = useOnboardingStore();
  const [selected, setSelected] = useState<WellnessGoal[]>([]);

  const toggleGoal = (goal: WellnessGoal) => {
    setSelected((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleNext = () => {
    updateData({ wellnessGoals: selected });
    router.push('/(onboarding)/preferences');
  };

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-8">
      <Text className="text-2xl font-light text-wellness-primary mb-2">Wellness Goals</Text>
      <Text className="text-wellness-muted mb-8">Select what matters most to you</Text>

      <View className="gap-3 mb-8">
        {GOALS.map(([value, label]) => (
          <View
            key={value}
            className={`p-4 rounded-2xl border ${
              selected.includes(value)
                ? 'bg-wellness-secondary/30 border-wellness-primary'
                : 'bg-white border-wellness-border'
            }`}
            onTouchEnd={() => toggleGoal(value)}
          >
            <Text className="text-wellness-text font-medium">{label}</Text>
          </View>
        ))}
      </View>

      <Button title="Continue" onPress={handleNext} disabled={selected.length === 0} />
    </ScrollView>
  );
}
