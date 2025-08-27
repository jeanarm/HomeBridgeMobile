import { View, Text } from "react-native";

export default function Forgot() {
  return (
    <View className="flex-1 items-center justify-center bg-sand-50 px-6">
      <Text className="text-ink-900 font-semibold text-lg">Forgot Password</Text>
      <Text className="text-ink-500 mt-2 text-center">
        (Coming soon) Request a password reset link.
      </Text>
    </View>
  );
}