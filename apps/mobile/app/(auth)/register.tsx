import { useState } from 'react';
import { View, Text, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { useAuthStore } from '@/store';
import { Button } from '@/components/Button';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const signUp = useAuthStore((s) => s.signUp);

  const handleRegister = async () => {
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await signUp(email.trim(), password);
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-wellness-bg"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerClassName="flex-grow justify-center p-8">
        <Text className="text-2xl font-light text-wellness-primary mb-2 text-center">
          Create Account
        </Text>
        <Text className="text-wellness-muted mb-8 text-center">
          Begin your wellness journey with AuraWell
        </Text>

        <TextInput
          className="bg-white border border-wellness-border rounded-2xl px-4 py-4 mb-4 text-wellness-text"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          className="bg-white border border-wellness-border rounded-2xl px-4 py-4 mb-4 text-wellness-text"
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TextInput
          className="bg-white border border-wellness-border rounded-2xl px-4 py-4 mb-4 text-wellness-text"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />

        {error ? <Text className="text-red-500 mb-4 text-center">{error}</Text> : null}

        <Button title="Create Account" onPress={handleRegister} loading={loading} className="mb-4" />

        <Link href="/(auth)/login" asChild>
          <Text className="text-center text-wellness-primary">
            Already have an account? <Text className="font-semibold">Sign in</Text>
          </Text>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
