import { View, Text, ScrollView } from 'react-native';
import { SAFETY_RESOURCES } from '@wellness/shared';
import { Card, CardTitle } from './Card';
import { Button } from './Button';

interface SafetyBannerProps {
  message: string;
  onDismiss?: () => void;
  onGetHelp?: () => void;
}

export function SafetyBanner({ message, onDismiss, onGetHelp }: SafetyBannerProps) {
  return (
    <Card className="bg-red-50 border-red-200 mb-4">
      <CardTitle>We&apos;re Here For You</CardTitle>
      <Text className="text-sm text-wellness-text leading-6 mb-4">{message}</Text>
      {onGetHelp && (
        <Button title="Crisis Resources" variant="danger" onPress={onGetHelp} className="mb-2" />
      )}
      {onDismiss && (
        <Button title="I understand" variant="outline" onPress={onDismiss} />
      )}
    </Card>
  );
}

export function CrisisSupportScreen() {
  return (
    <ScrollView className="flex-1 bg-wellness-bg p-6">
      <Text className="text-2xl font-light text-wellness-primary mb-2">Crisis Support</Text>
      <Text className="text-wellness-muted mb-6 leading-6">
        If you or someone you know is in crisis, please reach out. You are not alone.
      </Text>

      {SAFETY_RESOURCES.map((resource) => (
        <Card key={resource.name} className="mb-4">
          <CardTitle>{resource.name}</CardTitle>
          <Text className="text-sm text-wellness-muted mb-2">{resource.description}</Text>
          <Text className="text-base font-semibold text-wellness-primary">{resource.contact}</Text>
        </Card>
      ))}

      <Card className="bg-amber-50 border-amber-200">
        <Text className="text-sm text-amber-800 leading-6">
          AuraWell is a wellness companion, not a crisis counselor or medical provider.
          If you are in immediate danger, please call 911.
        </Text>
      </Card>
    </ScrollView>
  );
}
