import { useState } from 'react';
import { View, Text, Switch, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { CAMERA_DISCLAIMER, SAFETY_DISCLAIMER } from '@auramind/shared';
import { useOnboardingStore, useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { scheduleWellnessNotifications } from '@/lib/notifications';
import { Button, ScreenContainer, Heading, Subtext, Card } from '@/components/ui';

export default function OnboardingConsent() {
  const router = useRouter();
  const { data, updateData, reset } = useOnboardingStore();
  const { loadUserData } = useAuthStore();
  const [cameraConsent, setCameraConsent] = useState(false);
  const [aiMemory, setAiMemory] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [greetingOnOpen, setGreetingOnOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  async function handleComplete() {
    setLoading(true);
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const payload = {
        ...data,
        cameraConsent,
        aiMemoryConsent: aiMemory,
        pushNotificationsEnabled: pushEnabled,
        greetingOnOpen,
        timezone,
      };
      updateData(payload);
      await api.updateProfile(payload);
      if (pushEnabled) await scheduleWellnessNotifications(timezone);
      reset();
      await loadUserData();
      router.replace('/(tabs)/home');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <ScrollView>
        <Heading>Privacy & consent</Heading>
        <Subtext className="mb-6">You're in control. Change these anytime in Settings.</Subtext>

        <ConsentRow
          label="Camera mood scan"
          description="Optional approximate wellness check-in via camera"
          value={cameraConsent}
          onChange={setCameraConsent}
        />
        <ConsentRow
          label="AI memory"
          description="Allow AuraMind to remember context from past conversations"
          value={aiMemory}
          onChange={setAiMemory}
        />
        <ConsentRow
          label="Push notifications"
          description="Morning and evening wellness reminders"
          value={pushEnabled}
          onChange={setPushEnabled}
        />
        <ConsentRow
          label="Greeting on app open"
          description="Personalized welcome when you open the app"
          value={greetingOnOpen}
          onChange={setGreetingOnOpen}
        />

        <Card className="mt-4 mb-6">
          <Text className="text-aura-textMuted text-sm leading-5 mb-3">{CAMERA_DISCLAIMER}</Text>
          <Text className="text-aura-textMuted text-sm leading-5">{SAFETY_DISCLAIMER}</Text>
        </Card>

        <Button title="Complete setup" onPress={handleComplete} loading={loading} className="mb-8" />
      </ScrollView>
    </ScreenContainer>
  );
}

function ConsentRow({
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
    <View className="flex-row items-center justify-between py-4 border-b border-aura-surfaceLight/30">
      <View className="flex-1 pr-4">
        <Text className="text-aura-text text-base">{label}</Text>
        <Text className="text-aura-textMuted text-sm mt-1">{description}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: '#5b8a9a' }} />
    </View>
  );
}
