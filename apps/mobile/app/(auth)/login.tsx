import { useState } from 'react';
import { View, Text, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { useAuthStore } from '@/store';
import { Button } from '@/components/Button';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const signIn = useAuthStore((s) => s.signIn);

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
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
        <View className="items-center mb-10">
          <Text className="text-4xl mb-2">🌿</Text>
          <Text className="text-3xl font-light text-wellness-primary">AuraWell</Text>
          <Text className="text-wellness-muted mt-2 text-center">
            Your gentle AI wellness companion
          </Text>
        </View>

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

        {error ? <Text className="text-red-500 mb-4 text-center">{error}</Text> : null}

        <Button title="Sign In" onPress={handleLogin} loading={loading} className="mb-4" />

        <Link href="/(auth)/register" asChild>
          <Text className="text-center text-wellness-primary">
            Don&apos;t have an account? <Text className="font-semibold">Sign up</Text>
          </Text>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
