import { View, Text, Linking, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { CRISIS_RESOURCES, SAFETY_DISCLAIMER } from '@auramind/shared';
import { ScreenContainer, Heading, Card, Button } from '@/components/ui';

export default function CrisisScreen() {
  const router = useRouter();

  return (
    <ScreenContainer>
      <ScrollView>
        <Heading>You matter</Heading>
        <Text className="text-aura-textMuted text-base leading-6 mb-6">
          If you are in crisis or experiencing an emergency, please reach out for professional help
          immediately. AuraMind provides wellness support only and cannot provide crisis intervention.
        </Text>

        <Card className="mb-4">
          <CrisisLink label="Call 988 — Suicide & Crisis Lifeline (US)" url="tel:988" />
          <CrisisLink label="Call 911 — Emergency Services" url="tel:911" />
          <CrisisLink label="Crisis Text Line — Text HOME to 741741" url="sms:741741&body=HOME" />
          <CrisisLink label="Find a Helpline (International)" url={CRISIS_RESOURCES.international} />
        </Card>

        <Card className="mb-6">
          <Text className="text-aura-textMuted text-sm leading-5">{SAFETY_DISCLAIMER}</Text>
        </Card>

        <Button title="I understand" onPress={() => router.back()} />
      </ScrollView>
    </ScreenContainer>
  );
}

function CrisisLink({ label, url }: { label: string; url: string }) {
  return (
    <Pressable onPress={() => Linking.openURL(url)} className="py-4 border-b border-aura-surfaceLight/30">
      <Text className="text-aura-primaryLight text-base">{label}</Text>
    </Pressable>
  );
}
