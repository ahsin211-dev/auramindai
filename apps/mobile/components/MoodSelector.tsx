import { View, Text } from 'react-native';
import { MOOD_LABELS, type MoodLevel } from '@wellness/shared';

const MOOD_EMOJIS: Record<MoodLevel, string> = {
  very_low: '😔',
  low: '😕',
  neutral: '😐',
  good: '🙂',
  great: '😊',
};

const MOOD_COLORS: Record<MoodLevel, string> = {
  very_low: 'bg-red-100 border-red-300',
  low: 'bg-orange-100 border-orange-300',
  neutral: 'bg-gray-100 border-gray-300',
  good: 'bg-green-100 border-green-300',
  great: 'bg-emerald-100 border-emerald-300',
};

interface MoodSelectorProps {
  selected: MoodLevel | null;
  onSelect: (mood: MoodLevel) => void;
}

export function MoodSelector({ selected, onSelect }: MoodSelectorProps) {
  const moods = Object.keys(MOOD_LABELS) as MoodLevel[];

  return (
    <View className="flex-row flex-wrap justify-center gap-3">
      {moods.map((mood) => (
        <MoodOption
          key={mood}
          mood={mood}
          selected={selected === mood}
          onSelect={() => onSelect(mood)}
        />
      ))}
    </View>
  );
}

function MoodOption({
  mood,
  selected,
  onSelect,
}: {
  mood: MoodLevel;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <View
      className={`items-center p-3 rounded-2xl border-2 min-w-[72px] ${MOOD_COLORS[mood]} ${selected ? 'border-wellness-primary' : 'border-transparent'}`}
      onTouchEnd={onSelect}
    >
      <Text className="text-2xl mb-1">{MOOD_EMOJIS[mood]}</Text>
      <Text className="text-xs text-wellness-muted text-center">{MOOD_LABELS[mood]}</Text>
    </View>
  );
}

interface SliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  minLabel?: string;
  maxLabel?: string;
}

export function LevelSlider({ label, value, onChange, minLabel = 'Low', maxLabel = 'High' }: SliderProps) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-wellness-text mb-2">{label}</Text>
      <View className="flex-row justify-between mb-2">
        {[1, 2, 3, 4, 5].map((level) => (
          <View
            key={level}
            className={`w-12 h-12 rounded-full items-center justify-center border-2 ${
              value === level
                ? 'bg-wellness-primary border-wellness-primary'
                : 'bg-wellness-bg border-wellness-border'
            }`}
            onTouchEnd={() => onChange(level)}
          >
            <Text className={value === level ? 'text-white font-bold' : 'text-wellness-muted'}>
              {level}
            </Text>
          </View>
        ))}
      </View>
      <View className="flex-row justify-between">
        <Text className="text-xs text-wellness-muted">{minLabel}</Text>
        <Text className="text-xs text-wellness-muted">{maxLabel}</Text>
      </View>
    </View>
  );
}
