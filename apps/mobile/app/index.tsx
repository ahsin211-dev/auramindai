import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  return (
    <View className="flex-1 bg-aura-bg items-center justify-center">
      <ActivityIndicator size="large" color="#5b8a9a" />
    </View>
  );
}
