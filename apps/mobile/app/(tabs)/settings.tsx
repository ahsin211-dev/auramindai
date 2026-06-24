import { useState } from 'react';
import { View, Text, ScrollView, Switch, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SAFETY_DISCLAIMER } from '@auramind/shared';
import { useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { Button, ScreenContainer, Heading, Card } from '@/components/ui';

export default function SettingsScreen() {
  const router = useRouter();
  const { profile, preferences, signOut, loadUserData } = useAuthStore();
  const [loading, setLoading] = useState(false);

  async function updatePref(key: string, value: unknown) {
    setLoading(true);
    try {
      await api.updatePreferences({ [key]: value });
      await loadUserData();
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Heading>Settings</Heading>
        <Text className="text-aura-textMuted mb-6">{profile?.email}</Text>

        <Card className="mb-4">
          <Text className="text-aura-text font-medium mb-4">Preferences</Text>
          <SettingToggle
            label="Astrology insights"
            value={preferences?.astrology_enabled ?? false}
            onChange={(v) => updatePref('astrologyEnabled', v)}
          />
          <SettingToggle
            label="Spiritual content"
            value={preferences?.spiritual_enabled ?? false}
            onChange={(v) => updatePref('spiritualEnabled', v)}
          />
          <SettingToggle
            label="Camera consent"
            value={preferences?.camera_consent ?? false}
            onChange={(v) => updatePref('cameraConsent', v)}
          />
          <SettingToggle
            label="AI memory"
            value={preferences?.ai_memory_consent ?? false}
            onChange={(v) => updatePref('aiMemoryConsent', v)}
          />
          <SettingToggle
            label="Push notifications"
            value={preferences?.push_notifications_enabled ?? false}
            onChange={(v) => updatePref('pushNotificationsEnabled', v)}
          />
          <SettingToggle
            label="Motion greeting"
            value={preferences?.motion_greeting_enabled ?? false}
            onChange={(v) => updatePref('motionGreetingEnabled', v)}
          />
        </Card>

        <Pressable onPress={() => router.push('/privacy')} className="mb-4">
          <Card>
            <Text className="text-aura-primaryLight">Privacy controls →</Text>
          </Card>
        </Pressable>

        <Pressable onPress={() => router.push('/crisis')} className="mb-4">
          <Card>
            <Text className="text-aura-danger">Crisis support resources →</Text>
          </Card>
        </Pressable>

        <Card className="mb-6">
          <Text className="text-aura-textMuted text-xs leading-5">{SAFETY_DISCLAIMER}</Text>
        </Card>

        <Button title="Sign out" variant="secondary" onPress={signOut} loading={loading} className="mb-8" />
      </ScrollView>
    </ScreenContainer>
  );
}

function SettingToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View className="flex-row items-center justify-between py-3 border-b border-aura-surfaceLight/20">
      <Text className="text-aura-text">{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: '#5b8a9a' }} />
    </View>
  );
}
