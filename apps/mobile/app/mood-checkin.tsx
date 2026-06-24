import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { useMoodStore, useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { MoodSelector, LevelSlider } from '@/components/MoodSelector';
import { Button } from '@/components/Button';
import { Card, CardTitle, CardDescription } from '@/components/Card';
import type { MoodLevel } from '@wellness/shared';

export default function MoodCheckinScreen() {
  const { currentMood, energyLevel, stressLevel, journalNote, setMood, setEnergy, setStress, setJournalNote, reset } = useMoodStore();
  const loadProfile = useAuthStore((s) => s.loadProfile);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<{
    summary: string;
    confirmationPrompt: string;
    suggestions: string[];
  } | null>(null);

  const handleSubmit = async () => {
    if (!currentMood) {
      Alert.alert('Select a mood', 'Please select how you are feeling.');
      return;
    }

    setLoading(true);
    try {
      await api.submitMoodCheckin({
        mood: currentMood,
        energyLevel,
        stressLevel,
        journalNote: journalNote || undefined,
        source: 'manual',
        userConfirmed: true,
      });

      const moodSummary = await api.getMoodSummary({
        mood: currentMood,
        energyLevel,
        stressLevel,
        journalNote: journalNote || undefined,
      }) as { summary: string; confirmationPrompt: string; suggestions: string[] };

      setSummary(moodSummary);
      await loadProfile();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to save check-in');
    } finally {
      setLoading(false);
    }
  };

  const handleDone = () => {
    reset();
    setSummary(null);
    router.back();
  };

  if (summary) {
    return (
      <ScrollView className="flex-1 bg-wellness-bg p-6">
        <Card className="mb-4">
          <CardTitle>Your Check-In</CardTitle>
          <CardDescription>{summary.summary}</CardDescription>
        </Card>

        <Card className="mb-4 bg-wellness-secondary/20">
          <CardDescription>{summary.confirmationPrompt}</CardDescription>
        </Card>

        <Text className="text-sm font-medium text-wellness-text mb-3">Gentle Suggestions</Text>
        {summary.suggestions.map((s, i) => (
          <Card key={i} className="mb-2 py-3">
            <Text className="text-sm text-wellness-text">• {s}</Text>
          </Card>
        ))}

        <Button title="Done" onPress={handleDone} className="mt-4" />
        <Button
          title="Talk to AI"
          variant="outline"
          onPress={() => {
            handleDone();
            router.push('/chat');
          }}
          className="mt-3"
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-6">
      <Text className="text-wellness-muted mb-6">How are you feeling right now?</Text>

      <MoodSelector selected={currentMood} onSelect={(m: MoodLevel) => setMood(m)} />

      <View className="mt-8">
        <LevelSlider label="Energy Level" value={energyLevel} onChange={setEnergy} minLabel="Drained" maxLabel="Energized" />
        <LevelSlider label="Stress Level" value={stressLevel} onChange={setStress} minLabel="Calm" maxLabel="Stressed" />
      </View>

      <Text className="text-sm font-medium text-wellness-text mb-2">Journal Note (optional)</Text>
      <TextInput
        className="bg-white border border-wellness-border rounded-2xl px-4 py-4 mb-6 text-wellness-text min-h-[100px]"
        placeholder="What's on your mind?"
        value={journalNote}
        onChangeText={setJournalNote}
        multiline
        textAlignVertical="top"
      />

      <Button title="Save Check-In" onPress={handleSubmit} loading={loading} disabled={!currentMood} />
    </ScrollView>
  );
}
