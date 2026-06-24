import { View, Text, ActivityIndicator } from 'react-native';

export function LoadingScreen({ message = 'Loading...' }: { message?: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-wellness-bg">
      <ActivityIndicator size="large" color="#6b8f71" />
      <Text className="mt-4 text-wellness-muted">{message}</Text>
    </View>
  );
}
