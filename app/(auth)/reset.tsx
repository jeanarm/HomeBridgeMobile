import { useLocalSearchParams, router } from "expo-router";
import { useState } from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { confirmReset } from "../../src/api/endpoints";
import Input from "../../src/components/Input";
import Button from "../../src/components/Button";
import { useT } from "../../src/i18n";

export default function Reset() {
  const { t } = useT();
  const { uid, token } = useLocalSearchParams<{ uid: string; token: string }>();
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);

  const onSubmit = async () => {
    try {
      await confirmReset(uid!, token!, password);
      setDone(true);
    } catch {
      alert(t("reset.failed"));
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-sand-50">
      <View className="flex-1 justify-center px-6">
        <View className="items-center mb-8">
          <View className="h-16 w-16 rounded-full bg-accent/10 items-center justify-center mb-4">
            <Ionicons name="lock-closed-outline" size={28} color="#0FA3B1" />
          </View>
          <Text className="text-ink-900 font-extrabold text-2xl">{t("reset.title")}</Text>
        </View>

        {done ? (
          <View className="items-center">
            <View className="bg-success/10 rounded-2xl px-5 py-5 items-center w-full mb-6">
              <Ionicons name="checkmark-circle" size={36} color="#16A34A" />
              <Text className="text-ink-700 text-center mt-3 text-base">
                {t("reset.success")}
              </Text>
            </View>
            <Button
              title={t("reset.goToLogin")}
              onPress={() => router.push("/(auth)/sign-in")}
            />
          </View>
        ) : (
          <>
            <Input
              label={t("reset.newPassword")}
              value={password}
              onChangeText={setPassword}
              placeholder={t("reset.placeholder")}
              secureTextEntry
            />
            <Button title={t("reset.button")} onPress={onSubmit} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
