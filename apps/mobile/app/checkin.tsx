import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { detectCrisisContent } from '@auramind/shared';
import type { MoodLevel } from '@auramind/shared';
import { useMoodStore } from '@/store';
import { api } from '@/lib/api';
import { MoodSelector, WellnessSlider } from '@/components/MoodSelector';
import { Button, ScreenContainer, Heading, Subtext, Card } from '@/components/ui';

export default function CheckinScreen() {
  const router = useRouter();
  const { setLastCheckin } = useMoodStore();
  const [mood, setMood] = useState<MoodLevel>(3);
  const [energy, setEnergy] = useState(50);
  const [stress, setStress] = useState(50);
  const [note, setNote] = useState('');
  const [summary, setSummary] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (note && detectCrisisContent(note)) {
      router.push('/crisis');
      await api.reportSafety({ triggerType: 'self_harm', source: 'checkin', messageExcerpt: note.slice(0, 500) });
      return;
    }

    setLoading(true);
    try {
      const result = await api.submitCheckin({
        moodLevel: mood,
        energyLevel: energy,
        stressLevel: stress,
        journalNote: note || undefined,
        source: 'manual',
      }) as { summary?: string; confirmationPrompt?: string };
      setLastCheckin({ moodLevel: mood, energyLevel: energy, stressLevel: stress, journalNote: note });
      setSummary(result.summary ?? '');
      setConfirmation(result.confirmationPrompt ?? '');
    } catch (e) {
      setSummary('Thank you for checking in with yourself today.');
    } finally {
      setLoading(false);
    }
  }

  if (summary) {
    return (
      <ScreenContainer>
        <Heading>Check-in complete</Heading>
        <Card className="mt-4 mb-4">
          <Text className="text-aura-text leading-6">{summary}</Text>
        </Card>
        {confirmation ? (
          <Card className="mb-4 border border-aura-warning/40">
            <Text className="text-aura-warning text-base">{confirmation}</Text>
          </Card>
        ) : null}
        <Button title="Talk to AI" onPress={() => router.replace('/chat')} />
        <Button title="Back to home" variant="ghost" onPress={() => router.back()} className="mt-2" />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} className="mb-4">
          <Text className="text-aura-primaryLight">← Back</Text>
        </Pressable>
        <Heading>Mood check-in</Heading>
        <Subtext className="mb-4">How are you feeling right now?</Subtext>

        <Text className="text-aura-textMuted mb-2">Mood</Text>
        <MoodSelector value={mood} onChange={setMood} />

        <View className="mt-6">
          <WellnessSlider label="Energy level" value={energy} onChange={setEnergy} />
          <WellnessSlider label="Stress level" value={stress} onChange={setStress} />
        </View>

        <Text className="text-aura-textMuted mb-2 mt-2">Journal note (optional)</Text>
        <TextInput
          className="bg-aura-surface rounded-2xl px-4 py-4 text-aura-text min-h-[100px] mb-4"
          placeholder="What's on your mind?"
          placeholderTextColor="#9aa0a6"
          value={note}
          onChangeText={setNote}
          multiline
          textAlignVertical="top"
        />

        <Button title="Save check-in" onPress={handleSubmit} loading={loading} className="mb-8" />
      </ScrollView>
    </ScreenContainer>
  );
}
