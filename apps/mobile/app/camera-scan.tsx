import { useState, useRef } from 'react';
import { View, Text, Pressable } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { CAMERA_DISCLAIMER } from '@auramind/shared';
import { useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { estimateMoodFromCameraPlaceholder, CAMERA_DISCLAIMER as LOCAL_DISCLAIMER } from '@/lib/camera';
import { Button, ScreenContainer, Card, Heading } from '@/components/ui';

export default function CameraScanScreen() {
  const router = useRouter();
  const { preferences } = useAuthStore();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<{
    confirmationPrompt: string;
    estimatedMood: number;
    estimatedEnergy: number;
    confidenceScore: number;
  } | null>(null);
  const cameraRef = useRef<CameraView>(null);

  if (!preferences?.camera_consent) {
    return (
      <ScreenContainer className="justify-center">
        <Heading>Camera not enabled</Heading>
        <Text className="text-aura-textMuted mt-4 mb-6">
          Enable camera consent in Settings to use mood scan.
        </Text>
        <Button title="Go to Settings" onPress={() => router.replace('/(tabs)/settings')} />
      </ScreenContainer>
    );
  }

  if (!permission?.granted) {
    return (
      <ScreenContainer className="justify-center">
        <Heading>Camera permission</Heading>
        <Text className="text-aura-textMuted mt-4 mb-6">{LOCAL_DISCLAIMER}</Text>
        <Button title="Grant permission" onPress={requestPermission} />
      </ScreenContainer>
    );
  }

  async function handleScan() {
    setScanning(true);
    const estimate = estimateMoodFromCameraPlaceholder();

    try {
      const response = await api.submitCameraSession({
        estimatedMood: estimate.estimatedMood,
        estimatedEnergy: estimate.estimatedEnergy,
        confidenceScore: estimate.confidenceScore,
        metadata: { mvp: true, timestamp: new Date().toISOString() },
      }) as { confirmationPrompt?: string };
      setResult({
        confirmationPrompt: response.confirmationPrompt ?? 'I may be sensing low energy. Is that accurate?',
        estimatedMood: estimate.estimatedMood,
        estimatedEnergy: estimate.estimatedEnergy,
        confidenceScore: estimate.confidenceScore,
      });
    } catch {
      setResult({
        confirmationPrompt: 'I may be sensing low energy. Is that accurate?',
        ...estimate,
      });
    } finally {
      setScanning(false);
    }
  }

  if (result) {
    return (
      <ScreenContainer>
        <Heading>Scan complete</Heading>
        <Card className="mt-4 mb-4">
          <Text className="text-aura-textMuted text-sm mb-2">
            Approximate estimate (confidence: {Math.round(result.confidenceScore * 100)}%)
          </Text>
          <Text className="text-aura-text text-lg mb-4">{result.confirmationPrompt}</Text>
          <Text className="text-aura-textMuted text-sm">{CAMERA_DISCLAIMER}</Text>
        </Card>
        <Button title="Yes, that's accurate" onPress={() => router.push('/checkin')} />
        <Button title="No, let me adjust" variant="secondary" onPress={() => router.push('/checkin')} className="mt-2" />
      </ScreenContainer>
    );
  }

  return (
    <View className="flex-1 bg-aura-bg">
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing="front">
        <View className="flex-1 justify-end p-6 bg-black/30">
          <Text className="text-white text-center mb-4 text-sm">{LOCAL_DISCLAIMER}</Text>
          <Pressable onPress={() => router.back()} className="mb-4">
            <Text className="text-aura-primaryLight text-center">Cancel</Text>
          </Pressable>
          <Button title={scanning ? 'Scanning...' : 'Start scan'} onPress={handleScan} loading={scanning} />
        </View>
      </CameraView>
    </View>
  );
}
