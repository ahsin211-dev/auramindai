import { View, Text, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { Card, CardTitle, CardDescription } from '@/components/Card';
import { Button } from '@/components/Button';

export default function PrivacyScreen() {
  const { preferences, loadProfile } = useAuthStore();

  const handleDeleteMemories = async () => {
    // Users can disable AI memory; full deletion would use a dedicated API
    await api.updatePreferences({ aiMemoryConsent: false });
    await loadProfile();
  };

  return (
    <ScrollView className="flex-1 bg-wellness-bg p-6">
      <Text className="text-wellness-muted mb-6">
        Your privacy matters. Control what AuraWell remembers and accesses.
      </Text>

      <Card className="mb-4">
        <CardTitle>Data We Store</CardTitle>
        <CardDescription>
          • Profile and preferences{'\n'}
          • Mood check-ins and journal notes{'\n'}
          • Conversation history{'\n'}
          • AI memories (only with your consent){'\n'}
          • Camera scan sessions (if enabled)
        </CardDescription>
      </Card>

      <Card className="mb-4">
        <CardTitle>Your Controls</CardTitle>
        <Text className="text-sm text-wellness-text mt-2">
          AI Memory: {preferences?.ai_memory_consent ? 'Enabled' : 'Disabled'}
        </Text>
        <Text className="text-sm text-wellness-text mt-1">
          Camera: {preferences?.camera_consent ? 'Enabled' : 'Disabled'}
        </Text>
        <Text className="text-sm text-wellness-text mt-1">
          Analytics: {preferences?.privacy_share_analytics ? 'Enabled' : 'Disabled'}
        </Text>
      </Card>

      <Card className="mb-4 bg-amber-50 border-amber-200">
        <CardDescription>
          AuraWell never shares your data with third parties for advertising.
          AI conversations are processed securely through our backend — the service role
          key is never exposed to the mobile app.
        </CardDescription>
      </Card>

      <Button
        title="Disable AI Memory"
        variant="outline"
        onPress={handleDeleteMemories}
        className="mb-3"
      />
      <Button
        title="Crisis Support Resources"
        variant="outline"
        onPress={() => router.push('/crisis')}
      />
    </ScrollView>
  );
}
