import { View, Text, Switch, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { CAMERA_DISCLAIMER, SAFETY_DISCLAIMER } from '@auramind/shared';
import { useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { ScreenContainer, Heading, Card } from '@/components/ui';

export default function PrivacyScreen() {
  const router = useRouter();
  const { preferences, loadUserData } = useAuthStore();

  async function update(key: string, value: boolean) {
    await api.updatePreferences({ [key]: value });
    await loadUserData();
  }

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} className="mb-4">
        <Text className="text-aura-primaryLight">← Back</Text>
      </Pressable>
      <Heading>Privacy controls</Heading>
      <Text className="text-aura-textMuted mb-6">Manage how your data is used</Text>

      <ScrollView>
        <Card className="mb-4">
          <PrivacyToggle label="AI memory" description="Store conversation context for personalized support" value={preferences?.ai_memory_consent ?? false} onChange={(v) => update('aiMemoryConsent', v)} />
          <PrivacyToggle label="Camera data" description="Allow optional camera mood scans" value={preferences?.camera_consent ?? false} onChange={(v) => update('cameraConsent', v)} />
          <PrivacyToggle label="Analytics" description="Share anonymous usage data to improve the app" value={preferences?.privacy_share_analytics ?? false} onChange={(v) => update('privacyShareAnalytics', v)} />
        </Card>

        <Card className="mb-4">
          <Text className="text-aura-textMuted text-sm leading-5 mb-3">{CAMERA_DISCLAIMER}</Text>
          <Text className="text-aura-textMuted text-sm leading-5">{SAFETY_DISCLAIMER}</Text>
        </Card>

        <Text className="text-aura-textMuted text-xs leading-5 mb-8">
          Your data is protected by Row Level Security in Supabase. Only you can access your personal
          wellness data. AI and privileged operations run through secure backend routes — the service
          role key is never exposed to this app.
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}

function PrivacyToggle({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View className="flex-row items-center justify-between py-4 border-b border-aura-surfaceLight/20">
      <View className="flex-1 pr-4">
        <Text className="text-aura-text">{label}</Text>
        <Text className="text-aura-textMuted text-sm mt-1">{description}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: '#5b8a9a' }} />
    </View>
  );
}
