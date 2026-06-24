import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store';
import { triggerAppOpenGreeting } from '@/lib/sensors';

export default function Index() {
  const { session, profile, setGreeting } = useAuthStore();

  useEffect(() => {
    if (session) {
      triggerAppOpenGreeting().then((greeting) => {
        if (greeting) setGreeting(greeting);
      });
    }
  }, [session, setGreeting]);

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!profile?.onboarding_completed) {
    return <Redirect href="/(onboarding)/welcome" />;
  }

  return <Redirect href="/(tabs)/home" />;
}
