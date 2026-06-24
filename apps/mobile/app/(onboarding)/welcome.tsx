import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, ScreenContainer, Heading, Subtext } from '@/components/ui';

export default function OnboardingWelcome() {
  const router = useRouter();

  return (
    <ScreenContainer className="justify-center">
      <Heading>Welcome to AuraMind</Heading>
      <Subtext className="mb-8">
        Let's personalize your wellness journey. This takes about 2 minutes. You can change everything later in
        Settings.
      </Subtext>
      <Button title="Get started" onPress={() => router.push('/(onboarding)/profile')} />
    </ScreenContainer>
  );
}
