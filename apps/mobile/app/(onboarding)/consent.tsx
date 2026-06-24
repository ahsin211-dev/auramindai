import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useOnboardingStore, useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { Button } from '@/components/Button';
import { requestNotificationPermissions } from '@/lib/notifications';

function ConsentToggle({
  title,
  description,
  value,
  onToggle,
}: {
  title: string;
  description: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <View
      className={`p-4 rounded-2xl border mb-3 ${
        value ? 'bg-wellness-secondary/30 border-wellness-primary' : 'bg-white border-wellness-border'
      }`}
      onTouchEnd={onToggle}
    >
      <Text className="text-wellness-text font-medium">{title}</Text>
      <Text className="text-xs text-wellness-muted mt-1 leading-5">{description}</Text>
      <Text className="text-xs text-wellness-primary mt-2 font-medium">
        {value ? 'Enabled' : 'Disabled'}
      </Text>
    </View>
  );
}

export default function ConsentScreen() {
  const { data, reset } = useOnboardingStore();
  const loadProfile = useAuthStore((s) => s.loadProfile);
  const [cameraConsent, setCameraConsent] = useState(false);
  const [aiMemoryConsent, setAiMemoryConsent] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleComplete = async () => {
    setLoading(true);
    setError('');
    try {
      if (pushEnabled) {
        await requestNotificationPermissions();
      }

      await api.completeOnboarding({
        ...data,
        cameraConsent,
        aiMemoryConsent,
        pushNotificationsEnabled: pushEnabled,
      });

      await loadProfile();
      reset();
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-8">
      <Text className="text-2xl font-light text-wellness-primary mb-2">Privacy & Consent</Text>
      <Text className="text-wellness-muted mb-8">
        You control what AuraWell can access. Change these anytime in Settings.
      </Text>

      <ConsentToggle
        title="Camera Access"
        description="Optional mood check-in scans. Estimates only — never a medical assessment."
        value={cameraConsent}
        onToggle={() => setCameraConsent(!cameraConsent)}
      />
      <ConsentToggle
        title="AI Memory"
        description="Allow AuraWell to remember context from past conversations for more personalized support."
        value={aiMemoryConsent}
        onToggle={() => setAiMemoryConsent(!aiMemoryConsent)}
      />
      <ConsentToggle
        title="Push Notifications"
        description="Morning and evening uplifting messages and mood reminders."
        value={pushEnabled}
        onToggle={() => setPushEnabled(!pushEnabled)}
      />

      <View className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 mt-4">
        <Text className="text-xs text-amber-800 leading-5">
          AuraWell provides wellness support only. It does not diagnose medical or mental health
          conditions. In crisis, please contact 988 or emergency services.
        </Text>
      </View>

      {error ? <Text className="text-red-500 mb-4 text-center">{error}</Text> : null}

      <Button title="Complete Setup" onPress={handleComplete} loading={loading} />
    </ScrollView>
  );
}
