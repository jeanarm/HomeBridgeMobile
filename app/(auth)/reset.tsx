import { useLocalSearchParams, router } from "expo-router";
import { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { confirmReset } from "../../src/api/endpoints";

export default function Reset() {
  const { uid, token } = useLocalSearchParams<{ uid: string; token: string }>();
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);

  const onSubmit = async () => {
    try {
      await confirmReset(uid!, token!, password);
      setDone(true);
    } catch {
      alert("Reset failed. Link expired?");
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-sand-50 px-6">
      <Text className="text-ink-900 font-semibold text-lg mb-4">Reset Password</Text>
      {done ? (
        <>
          <Text className="text-green-600 mb-4">Password reset successful ✅</Text>
          <Pressable
            onPress={() => router.push("/(auth)/sign-in")}
            className="bg-primary px-4 py-3 rounded w-full items-center"
          >
            <Text className="text-white font-semibold">Go to Login</Text>
          </Pressable>
        </>
      ) : (
        <>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="New password"
            secureTextEntry
            className="w-full border border-sand-300 rounded px-4 py-3 mb-4"
          />
          <Pressable
            onPress={onSubmit}
            className="bg-primary px-4 py-3 rounded w-full items-center"
          >
            <Text className="text-white font-semibold">Confirm Reset</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}