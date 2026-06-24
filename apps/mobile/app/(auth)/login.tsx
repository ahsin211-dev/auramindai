import { useState } from 'react';
import { View, Text, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { APP_NAME, SAFETY_DISCLAIMER } from '@auramind/shared';
import { supabase } from '@/lib/supabase';
import { Button, ScreenContainer, Subtext } from '@/components/ui';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAuth() {
    setLoading(true);
    setError('');
    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer className="justify-center">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text className="text-aura-primaryLight text-4xl font-light mb-2">{APP_NAME}</Text>
          <Subtext className="mb-8">Your gentle AI wellness companion</Subtext>

          <TextInput
            className="bg-aura-surface border border-aura-surfaceLight rounded-2xl px-4 py-4 text-aura-text mb-4"
            placeholder="Email"
            placeholderTextColor="#9aa0a6"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            className="bg-aura-surface border border-aura-surfaceLight rounded-2xl px-4 py-4 text-aura-text mb-4"
            placeholder="Password"
            placeholderTextColor="#9aa0a6"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {error ? <Text className="text-aura-danger mb-4">{error}</Text> : null}

          <Button title={isSignUp ? 'Create account' : 'Sign in'} onPress={handleAuth} loading={loading} />
          <Button
            title={isSignUp ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
            variant="ghost"
            onPress={() => setIsSignUp(!isSignUp)}
            className="mt-2"
          />

          <Text className="text-aura-textMuted text-xs mt-8 leading-5">{SAFETY_DISCLAIMER}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
