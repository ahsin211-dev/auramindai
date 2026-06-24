import { useState, useRef } from 'react';
import { View, Text, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { api } from '@/lib/api';
import { Button } from '@/components/Button';
import { Card, CardDescription } from '@/components/Card';
import { MOOD_LABELS, type MoodLevel } from '@wellness/shared';
import { CAMERA_MOOD_DISCLAIMER } from '@wellness/shared';

export default function CameraScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<{
    mood_estimate: MoodLevel;
    energy_estimate: number;
    confidence_score: number;
    confirmationPrompt: string;
    disclaimer: string;
  } | null>(null);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    return <View className="flex-1 bg-wellness-bg" />;
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-wellness-bg justify-center p-8">
        <Text className="text-wellness-text text-center mb-4">
          Camera access is needed for mood scan check-ins.
        </Text>
        <Text className="text-xs text-wellness-muted text-center mb-6">
          {CAMERA_MOOD_DISCLAIMER}
        </Text>
        <Button title="Grant Permission" onPress={requestPermission} />
      </View>
    );
  }

  const handleScan = async () => {
    setScanning(true);
    try {
      const response = await api.createCameraSession() as {
        session: {
          mood_estimate: MoodLevel;
          energy_estimate: number;
          confidence_score: number;
        };
        confirmationPrompt: string;
        disclaimer: string;
      };

      setResult({
        mood_estimate: response.session.mood_estimate,
        energy_estimate: response.session.energy_estimate,
        confidence_score: response.session.confidence_score,
        confirmationPrompt: response.confirmationPrompt,
        disclaimer: response.disclaimer,
      });
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Scan failed');
    } finally {
      setScanning(false);
    }
  };

  const handleConfirm = async (confirmed: boolean) => {
    if (!result) return;

    if (confirmed) {
      await api.submitMoodCheckin({
        mood: result.mood_estimate,
        energyLevel: result.energy_estimate,
        stressLevel: 3,
        source: 'camera',
        confidenceScore: result.confidence_score,
        userConfirmed: true,
      });
    }

    router.back();
  };

  if (result) {
    return (
      <View className="flex-1 bg-wellness-bg p-6 justify-center">
        <Card className="mb-4">
          <Text className="text-3xl text-center mb-2">
            {result.mood_estimate === 'great' ? '😊' :
             result.mood_estimate === 'good' ? '🙂' :
             result.mood_estimate === 'neutral' ? '😐' :
             result.mood_estimate === 'low' ? '😕' : '😔'}
          </Text>
          <Text className="text-center text-wellness-text font-medium mb-1">
            Estimated: {MOOD_LABELS[result.mood_estimate]}
          </Text>
          <Text className="text-center text-xs text-wellness-muted mb-4">
            Confidence: {Math.round(result.confidence_score * 100)}% — estimate only
          </Text>
          <CardDescription>{result.confirmationPrompt}</CardDescription>
        </Card>

        <Text className="text-xs text-wellness-muted text-center mb-6 italic">
          {result.disclaimer}
        </Text>

        <Button title="Yes, that's accurate" onPress={() => handleConfirm(true)} className="mb-3" />
        <Button title="No, let me adjust" variant="outline" onPress={() => router.push('/mood-checkin')} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing="front">
        <View className="flex-1 justify-end p-6">
          <Text className="text-white text-center text-sm mb-4 opacity-80">
            {CAMERA_MOOD_DISCLAIMER}
          </Text>
          <Button
            title={scanning ? 'Scanning...' : 'Scan Mood'}
            onPress={handleScan}
            loading={scanning}
          />
        </View>
      </CameraView>
    </View>
  );
}
