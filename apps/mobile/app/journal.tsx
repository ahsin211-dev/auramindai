import { useEffect, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store';
import { Card, CardTitle, CardDescription } from '@/components/Card';
import { MOOD_LABELS } from '@wellness/shared';
import type { MoodCheckin } from '@wellness/shared';

export default function JournalScreen() {
  const session = useAuthStore((s) => s.session);
  const [checkins, setCheckins] = useState<MoodCheckin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) return;

    supabase
      .from('mood_checkins')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => {
        setCheckins((data as MoodCheckin[]) ?? []);
        setLoading(false);
      });
  }, [session?.user?.id]);

  if (loading) {
    return (
      <View className="flex-1 bg-wellness-bg justify-center items-center">
        <Text className="text-wellness-muted">Loading history...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-6">
      <Text className="text-wellness-muted mb-6">Your recent mood check-ins</Text>

      {checkins.length === 0 ? (
        <Card>
          <CardDescription>
            No check-ins yet. Start with a mood check-in from the Home screen.
          </CardDescription>
        </Card>
      ) : (
        checkins.map((checkin) => (
          <Card key={checkin.id} className="mb-3">
            <View className="flex-row justify-between items-center mb-2">
              <CardTitle>{MOOD_LABELS[checkin.mood]}</CardTitle>
              <Text className="text-xs text-wellness-muted">
                {new Date(checkin.created_at).toLocaleDateString()}
              </Text>
            </View>
            <Text className="text-sm text-wellness-muted mb-1">
              Energy {checkin.energy_level}/5 · Stress {checkin.stress_level}/5
            </Text>
            {checkin.journal_note ? (
              <CardDescription>{checkin.journal_note}</CardDescription>
            ) : null}
          </Card>
        ))
      )}
    </ScrollView>
  );
}
