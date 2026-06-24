import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { detectCrisisContent } from '@auramind/shared';
import { useChatStore, useMoodStore } from '@/store';
import { api } from '@/lib/api';
import { Button, ScreenContainer, SafetyBanner } from '@/components/ui';

export default function ChatScreen() {
  const router = useRouter();
  const { messages, addMessage, sessionId, setSessionId, clearChat } = useChatStore();
  const { lastCheckin } = useMoodStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [safetyTriggered, setSafetyTriggered] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length === 0) {
      addMessage({
        role: 'assistant',
        content:
          "Hello. I'm here to support your wellness journey. How are you feeling today? Remember, I'm not a medical professional — just a gentle companion.",
      });
    }
  }, []);

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');

    if (detectCrisisContent(userMsg)) {
      setSafetyTriggered(true);
      router.push('/crisis');
      await api.reportSafety({ triggerType: 'self_harm', source: 'chat', messageExcerpt: userMsg.slice(0, 500) });
    }

    addMessage({ role: 'user', content: userMsg });
    setLoading(true);

    try {
      const response = await api.chat({
        message: userMsg,
        sessionId: sessionId ?? undefined,
        moodContext: lastCheckin ?? undefined,
      });
      setSessionId(response.sessionId);
      addMessage({
        role: 'assistant',
        content: response.message,
        safetyFlagged: response.safetyTriggered,
      });
      if (response.safetyTriggered) {
        setSafetyTriggered(true);
      }
    } catch {
      addMessage({
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again in a moment.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer className="pb-0">
      <View className="flex-row justify-between items-center mb-4">
        <Pressable onPress={() => router.back()}>
          <Text className="text-aura-primaryLight">← Back</Text>
        </Pressable>
        <Pressable onPress={clearChat}>
          <Text className="text-aura-textMuted text-sm">New chat</Text>
        </Pressable>
      </View>

      {safetyTriggered && (
        <SafetyBanner message="If you're in crisis, please use the Crisis Support resources. AuraMind cannot provide emergency intervention." />
      )}

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        className="flex-1"
        onContentSizeChange={() => listRef.current?.scrollToEnd()}
        renderItem={({ item }) => (
          <View
            className={`mb-3 max-w-[85%] rounded-2xl px-4 py-3 ${
              item.role === 'user'
                ? 'bg-aura-primary self-end'
                : item.safetyFlagged
                  ? 'bg-aura-danger/20 border border-aura-danger/40 self-start'
                  : 'bg-aura-surface self-start'
            }`}
          >
            <Text className="text-aura-text leading-5">{item.content}</Text>
          </View>
        )}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View className="flex-row items-center gap-2 py-3 border-t border-aura-surfaceLight/30">
          <TextInput
            className="flex-1 bg-aura-surface rounded-2xl px-4 py-3 text-aura-text max-h-24"
            placeholder="Share what's on your mind..."
            placeholderTextColor="#9aa0a6"
            value={input}
            onChangeText={setInput}
            multiline
          />
          <Button title="Send" onPress={sendMessage} loading={loading} className="px-4 py-3" />
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
