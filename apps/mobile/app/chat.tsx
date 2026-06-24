import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuthStore } from '@/store';
import { api } from '@/lib/api';
import { Button } from '@/components/Button';
import { SafetyBanner } from '@/components/SafetyBanner';
import { router } from 'expo-router';
import type { ConversationMessage } from '@wellness/shared';

export default function ChatScreen() {
  const {
    chatMessages,
    chatSessionId,
    latestCheckin,
    addChatMessage,
    setChatSessionId,
    safetyTriggered,
    setSafetyTriggered,
    clearChat,
  } = useAuthStore();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [safetyMessage, setSafetyMessage] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ConversationMessage = {
      id: Date.now().toString(),
      session_id: chatSessionId ?? '',
      user_id: '',
      role: 'user',
      content: input.trim(),
      safety_flagged: false,
      created_at: new Date().toISOString(),
    };

    addChatMessage(userMessage);
    setInput('');
    setLoading(true);

    try {
      const response = await api.sendChatMessage({
        message: userMessage.content,
        sessionId: chatSessionId ?? undefined,
        moodContext: latestCheckin?.mood,
        energyLevel: latestCheckin?.energy_level,
        stressLevel: latestCheckin?.stress_level,
      }) as {
        sessionId: string;
        message: string;
        safetyTriggered: boolean;
        safetyMessage?: string;
      };

      setChatSessionId(response.sessionId);

      const assistantMessage: ConversationMessage = {
        id: (Date.now() + 1).toString(),
        session_id: response.sessionId,
        user_id: '',
        role: 'assistant',
        content: response.message,
        safety_flagged: response.safetyTriggered,
        created_at: new Date().toISOString(),
      };

      addChatMessage(assistantMessage);

      if (response.safetyTriggered) {
        setSafetyTriggered(true);
        setSafetyMessage(response.safetyMessage ?? response.message);
      }
    } catch (e) {
      const errorMessage: ConversationMessage = {
        id: (Date.now() + 1).toString(),
        session_id: chatSessionId ?? '',
        user_id: '',
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again in a moment.",
        safety_flagged: false,
        created_at: new Date().toISOString(),
      };
      addChatMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-wellness-bg"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {safetyTriggered && safetyMessage ? (
        <View className="p-4">
          <SafetyBanner
            message={safetyMessage}
            onGetHelp={() => router.push('/crisis')}
            onDismiss={() => setSafetyTriggered(false)}
          />
        </View>
      ) : null}

      <FlatList
        ref={flatListRef}
        data={chatMessages}
        keyExtractor={(item) => item.id}
        contentContainerClassName="p-4 pb-2"
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        ListEmptyComponent={
          <View className="items-center py-10">
            <Text className="text-4xl mb-4">💬</Text>
            <Text className="text-wellness-muted text-center leading-6">
              I&apos;m here to listen and support you.{'\n'}
              Share what&apos;s on your mind.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View
            className={`mb-3 max-w-[85%] p-4 rounded-2xl ${
              item.role === 'user'
                ? 'bg-wellness-primary self-end rounded-br-sm'
                : 'bg-white border border-wellness-border self-start rounded-bl-sm'
            }`}
          >
            <Text className={item.role === 'user' ? 'text-white' : 'text-wellness-text'}>
              {item.content}
            </Text>
          </View>
        )}
      />

      <View className="flex-row items-end p-4 border-t border-wellness-border bg-white gap-2">
        {chatMessages.length > 0 && (
          <Button title="Clear" variant="outline" onPress={clearChat} className="px-3 py-2" />
        )}
        <TextInput
          className="flex-1 bg-wellness-bg border border-wellness-border rounded-2xl px-4 py-3 text-wellness-text max-h-24"
          placeholder="Type a message..."
          value={input}
          onChangeText={setInput}
          multiline
        />
        <Button title="Send" onPress={sendMessage} loading={loading} className="px-4 py-3" />
      </View>
    </KeyboardAvoidingView>
  );
}
