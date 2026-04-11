import { useState } from "react";
import { View, Text, Alert, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { requestReset } from "../../src/api/endpoints";
import Input from "../../src/components/Input";
import Button from "../../src/components/Button";
import { useT } from "../../src/i18n";

export default function Forgot() {
  const { t } = useT();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const onSubmit = async () => {
    try {
      await requestReset(email);
      setSent(true);
    } catch {
      Alert.alert("Error", "Error sending reset link");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-sand-50">
      <View className="px-6 pt-4">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="h-10 w-10 rounded-full bg-white items-center justify-center border border-sand-200"
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
        </Pressable>
      </View>

      <View className="flex-1 justify-center px-6">
        <View className="items-center mb-8">
          <View className="h-16 w-16 rounded-full bg-accent/10 items-center justify-center mb-4">
            <Ionicons name="key-outline" size={28} color="#0FA3B1" />
          </View>
          <Text className="text-ink-900 font-extrabold text-2xl">{t("forgot.title")}</Text>
          <Text className="text-ink-500 mt-1 text-center">
            {sent ? "" : t("forgot.subtitle")}
          </Text>
        </View>

        {sent ? (
          <View className="bg-success/10 rounded-2xl px-5 py-5 items-center">
            <Ionicons name="checkmark-circle" size={36} color="#16A34A" />
            <Text className="text-ink-700 text-center mt-3 text-base leading-6">
              {t("forgot.sent")}
            </Text>
          </View>
        ) : (
          <>
            <Input
              label={t("forgot.email")}
              value={email}
              onChangeText={setEmail}
              placeholder={t("forgot.emailPlaceholder")}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Button title={t("forgot.button")} onPress={onSubmit} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
