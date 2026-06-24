import { View, Text, Pressable } from 'react-native';
import { MOOD_LABELS } from '@auramind/shared';
import { cn } from '@/lib/utils';

interface MoodSelectorProps {
  value: number;
  onChange: (mood: 1 | 2 | 3 | 4 | 5) => void;
}

const MOOD_EMOJIS = ['😔', '😕', '😐', '🙂', '😊'];

export function MoodSelector({ value, onChange }: MoodSelectorProps) {
  return (
    <View className="flex-row justify-between mt-4">
      {([1, 2, 3, 4, 5] as const).map((mood, i) => (
        <Pressable
          key={mood}
          onPress={() => onChange(mood)}
          className={cn(
            'items-center p-3 rounded-2xl flex-1 mx-1',
            value === mood ? 'bg-aura-primary/30 border border-aura-primary' : 'bg-aura-surface'
          )}
        >
          <Text className="text-2xl mb-1">{MOOD_EMOJIS[i]}</Text>
          <Text className="text-aura-textMuted text-xs text-center">{MOOD_LABELS[mood]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

interface SliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  color?: string;
}

export function WellnessSlider({ label, value, onChange }: SliderProps) {
  return (
    <View className="mb-6">
      <View className="flex-row justify-between mb-2">
        <Text className="text-aura-text text-base">{label}</Text>
        <Text className="text-aura-primaryLight font-medium">{value}%</Text>
      </View>
      <View className="flex-row justify-between">
        {[0, 25, 50, 75, 100].map((v) => (
          <Pressable
            key={v}
            onPress={() => onChange(v)}
            className={cn(
              'w-14 h-10 rounded-xl items-center justify-center',
              Math.abs(value - v) < 13 ? 'bg-aura-primary' : 'bg-aura-surfaceLight'
            )}
          >
            <Text className="text-aura-text text-xs">{v}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
