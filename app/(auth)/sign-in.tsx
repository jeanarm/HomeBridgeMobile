import { useState } from "react";
import { View, Text, Alert, Pressable, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { Link, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import { login, me } from "../../src/api/endpoints";
import Input from "../../src/components/Input";
import Button from "../../src/components/Button";
import type { AxiosError } from "axios";
import { ZodError } from "zod";
import { useT } from "../../src/i18n";
import { registerForPushNotifications } from "../../src/utils/notifications";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "(unset)";

type FieldErrors = Partial<
  Record<"username" | "password" | "non_field_errors" | "detail", string>
>;

function coerceFirst(val: unknown): string | undefined {
  if (typeof val === "string") return val;
  if (Array.isArray(val) && typeof val[0] === "string") return val[0];
  if (val && typeof val === "object") {
    const firstKey = Object.keys(val as any)[0];
    const v = (val as any)[firstKey];
    return typeof v === "string" ? v : Array.isArray(v) ? v[0] : undefined;
  }
  return undefined;
}

function parseError(e: unknown): FieldErrors {
  if (e instanceof ZodError) {
    return { detail: "App/server response mismatch (Zod). Check API version/URL." };
  }
  if (e instanceof Error && !(e as any).response) {
    return { detail: e.message };
  }
  const err = e as AxiosError<any>;
  if (!err?.response) {
    return {
      detail: `Couldn't reach the server at ${BASE_URL}. Check API URL, Wi-Fi/VPN, and that the backend is running.`,
    };
  }
  const data = err.response.data;
  const out: FieldErrors = {};
  const detail = coerceFirst((data as any)?.detail);
  if (detail) out.detail = detail;

  (["username", "password"] as const).forEach((f) => {
    const msg = coerceFirst((data as any)?.[f]);
    if (msg) out[f] = msg;
  });

  const nfe = coerceFirst((data as any)?.non_field_errors);
  if (nfe) out.non_field_errors = nfe;

  if (Object.keys(out).length === 0) {
    out.detail = "Sign in failed. Please check your credentials.";
  }
  return out;
}

export default function SignIn() {
  const { t } = useT();
  const [username, setU] = useState("");
  const [password, setP] = useState("");
  const [loading, setL] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const validate = () => {
    const err: FieldErrors = {};
    if (!username.trim()) err.username = t("signIn.usernameRequired");
    if (!password) err.password = t("signIn.passwordRequired");
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const onSignIn = async () => {
    if (!validate()) return;
    try {
      setL(true);
      setErrors({});

      const tokens = await login({ username: username.trim(), password });
      await SecureStore.setItemAsync("access", tokens.access);
      await SecureStore.setItemAsync("refresh", tokens.refresh);

      await me();
      router.replace("/(tabs)/discovery");
      registerForPushNotifications();
    } catch (e) {
      const parsed = parseError(e);
      setErrors(parsed);
      Alert.alert(t("signIn.failed"), parsed.detail ?? parsed.non_field_errors ?? t("signIn.tryAgain"));
    } finally {
      setL(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-sand-50">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.select({ ios: "padding", android: undefined })}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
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

          <View className="px-6 pt-6">
            <Text className="text-3xl font-extrabold text-ink-900">{t("signIn.title")}</Text>
            <Text className="text-ink-500 mt-1 text-base">{t("signIn.subtitle")}</Text>
          </View>

          <View className="px-6 mt-8">
            <Input
              label={t("signIn.username")}
              value={username}
              onChangeText={(v: string) => {
                setU(v);
                if (errors.username) setErrors({ ...errors, username: undefined });
              }}
              autoCapitalize="none"
              placeholder={t("signIn.usernamePlaceholder")}
            />
            {errors.username ? <Text className="text-danger text-sm -mt-2 mb-2">{errors.username}</Text> : null}

            <Input
              label={t("signIn.password")}
              value={password}
              onChangeText={(v: string) => {
                setP(v);
                if (errors.password) setErrors({ ...errors, password: undefined });
              }}
              secureTextEntry
              placeholder={t("signIn.passwordPlaceholder")}
            />
            {errors.password ? <Text className="text-danger text-sm -mt-2 mb-2">{errors.password}</Text> : null}

            {errors.non_field_errors || errors.detail ? (
              <View className="bg-danger/10 rounded-xl px-4 py-3 mb-4">
                <Text className="text-danger text-sm">{errors.non_field_errors ?? errors.detail}</Text>
              </View>
            ) : null}

            <View className="h-2" />
            <Button title={loading ? t("signIn.loading") : t("signIn.button")} onPress={onSignIn} disabled={loading} />

            <View className="mt-6 flex-row items-center justify-between">
              <Link href="/(auth)/forgot">
                <Text className="text-accent font-medium">{t("signIn.forgot")}</Text>
              </Link>
              <Link href="/(auth)/sign-up">
                <Text className="text-ink-500">{t("signIn.createAccount")}</Text>
              </Link>
            </View>

            {__DEV__ && <Text className="mt-8 text-xs text-ink-300">API: {BASE_URL}</Text>}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
