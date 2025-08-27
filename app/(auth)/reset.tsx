import { View, Text } from "react-native";

export default function Reset() {
  return (
    <View className="flex-1 items-center justify-center bg-sand-50 px-6">
      <Text className="text-ink-900 font-semibold text-lg">Reset Password</Text>
      <Text className="text-ink-500 mt-2 text-center">
        (Coming soon) Paste your token and set a new password.
      </Text>
    </View>
  );
}