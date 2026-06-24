import { useState } from 'react';
import { View, Text, ScrollView, Switch } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { Card, CardTitle } from '@/components/Card';
import { Button } from '@/components/Button';

export default function SettingsScreen() {
  const { profile, preferences, signOut, loadProfile } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const updatePref = async (key: string, value: boolean) => {
    setLoading(true);
    try {
      await api.updatePreferences({ [key]: value });
      await loadProfile();
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-6">
      <Text className="text-2xl font-light text-wellness-primary mb-6">Settings</Text>

      <Card className="mb-4">
        <CardTitle>Profile</CardTitle>
        <Text className="text-wellness-text">{profile?.name}</Text>
        <Text className="text-wellness-muted text-sm">{profile?.email}</Text>
      </Card>

      <Card className="mb-4">
        <CardTitle>Preferences</CardTitle>
        <SettingRow
          label="Astrology Insights"
          value={preferences?.astrology_enabled ?? false}
          onToggle={(v) => updatePref('astrologyEnabled', v)}
        />
        <SettingRow
          label="Spiritual Content"
          value={preferences?.spiritual_enabled ?? false}
          onToggle={(v) => updatePref('spiritualEnabled', v)}
        />
        <SettingRow
          label="Camera Access"
          value={preferences?.camera_consent ?? false}
          onToggle={(v) => updatePref('cameraConsent', v)}
        />
        <SettingRow
          label="AI Memory"
          value={preferences?.ai_memory_consent ?? false}
          onToggle={(v) => updatePref('aiMemoryConsent', v)}
        />
        <SettingRow
          label="Push Notifications"
          value={preferences?.push_notifications_enabled ?? false}
          onToggle={(v) => updatePref('pushNotificationsEnabled', v)}
        />
      </Card>

      <Button
        title="Privacy Controls"
        variant="outline"
        onPress={() => router.push('/privacy')}
        className="mb-3"
      />
      <Button
        title="Crisis Support"
        variant="outline"
        onPress={() => router.push('/crisis')}
        className="mb-3"
      />
      <Button title="Sign Out" variant="danger" onPress={signOut} loading={loading} />
    </ScrollView>
  );
}

function SettingRow({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: boolean;
  onToggle: (value: boolean) => void;
}) {
  return (
    <View className="flex-row justify-between items-center py-3 border-b border-wellness-border">
      <Text className="text-wellness-text">{label}</Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#e8e4df', true: '#a8c5a0' }}
        thumbColor={value ? '#6b8f71' : '#f4f3f4'}
      />
    </View>
  );
}
