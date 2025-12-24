import { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { requestReset } from "../../src/api/endpoints";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const onSubmit = async () => {
    try {
      await requestReset(email);
      setSent(true);
    } catch {
      alert("Error sending reset link");
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-sand-50 px-6">
      <Text className="text-ink-900 font-semibold text-lg mb-4">Forgot Password</Text>
      {sent ? (
        <Text className="text-ink-500 text-center">
          We sent a reset link to your email.  
          Tap the link and this app will open automatically.
        </Text>
      ) : (
        <>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            className="w-full border border-sand-300 rounded px-4 py-3 mb-4"
          />
          <Pressable
            onPress={onSubmit}
            className="bg-primary px-4 py-3 rounded w-full items-center"
          >
            <Text className="text-white font-semibold">Send Reset Link</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}