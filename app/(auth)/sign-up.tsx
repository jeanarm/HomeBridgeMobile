import { useState } from "react";
import { View, Text, Alert, Pressable, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { Link, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import { register, login, me, type RegisterBody } from "../../src/api/endpoints";
import Input from "../../src/components/Input";
import Button from "../../src/components/Button";
import type { AxiosError } from "axios";
import { ZodError } from "zod";
import { useT } from "../../src/i18n";
import { registerForPushNotifications } from "../../src/utils/notifications";

type Field = "username" | "email" | "password" | "confirmPassword" | "display_name" | "non_field_errors" | "detail";
type FieldErrors = Partial<Record<Field, string>>;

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
  if (!err?.response) return { detail: "Couldn't reach the server. Check API URL or network." };

  const data = err.response.data;
  const out: FieldErrors = {};
  const detail = coerceFirst((data as any).detail);
  if (detail) out.detail = detail;

  (["username", "email", "password", "display_name"] as const).forEach((f) => {
    const msg = coerceFirst((data as any)[f]);
    if (msg) out[f] = msg;
  });

  const nfe = coerceFirst((data as any).non_field_errors);
  if (nfe) out.non_field_errors = nfe;

  if (Object.keys(out).length === 0) {
    out.detail = "Sign up failed. Please review your inputs.";
  }
  return out;
}

export default function SignUp() {
  const { t } = useT();
  const [username, setU] = useState("");
  const [email, setE] = useState("");
  const [password, setP] = useState("");
  const [confirmPassword, setCP] = useState("");
  const [displayName, setDN] = useState("");

  const [agreed, setAgreed] = useState(false);
  const [loading, setL] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const validate = () => {
    const err: FieldErrors = {};
    if (!username.trim()) err.username = t("signIn.usernameRequired");
    if (!email.trim()) err.email = t("signUp.emailRequired");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) err.email = t("signUp.emailInvalid");
    if (password.length < 6) err.password = t("signUp.passwordHint");
    if (password !== confirmPassword) err.confirmPassword = t("signUp.passwordsMismatch");
    if (!displayName.trim()) err.display_name = t("signUp.displayNameRequired");
    if (!agreed) err.detail = t("signUp.mustAgree");
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const buildPayload = (): RegisterBody => ({
    username: username.trim(),
    email: email.trim(),
    password,
    display_name: displayName.trim(),
  });

  const onSignUp = async () => {
    if (!validate()) return;
    setL(true);
    setErrors({});

    try {
      await register(buildPayload());
    } catch (e) {
      const parsed = parseError(e);
      setErrors(parsed);
      Alert.alert("Sign up failed", parsed.detail ?? parsed.non_field_errors ?? "Please check the fields.");
      setL(false);
      return;
    }

    try {
      const tokens = await login({ username: username.trim(), password });
      await SecureStore.setItemAsync("access", tokens.access);
      await SecureStore.setItemAsync("refresh", tokens.refresh);
      await me();
      router.replace("/(tabs)/discovery");
      registerForPushNotifications();
    } catch (e) {
      const parsed = parseError(e);
      Alert.alert("Login after sign up failed", parsed.detail ?? parsed.non_field_errors ?? "Try signing in manually.");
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
            <Text className="text-3xl font-extrabold text-ink-900">{t("signUp.title")}</Text>
            <Text className="text-ink-500 mt-1 text-base">{t("signUp.subtitle")}</Text>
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
            {errors.username && <Text className="text-danger text-sm -mt-2 mb-2">{errors.username}</Text>}

            <Input
              label={t("signUp.email")}
              value={email}
              onChangeText={(v: string) => {
                setE(v);
                if (errors.email) setErrors({ ...errors, email: undefined });
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder={t("signUp.emailPlaceholder")}
            />
            {errors.email && <Text className="text-danger text-sm -mt-2 mb-2">{errors.email}</Text>}

            <Input
              label={t("signIn.password")}
              value={password}
              onChangeText={(v: string) => {
                setP(v);
                if (errors.password) setErrors({ ...errors, password: undefined });
              }}
              secureTextEntry
              placeholder={t("signUp.passwordLength")}
            />
            {errors.password && <Text className="text-danger text-sm -mt-2 mb-2">{errors.password}</Text>}

            <Input
              label={t("signUp.confirmPassword")}
              value={confirmPassword}
              onChangeText={(v: string) => {
                setCP(v);
                if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined });
              }}
              secureTextEntry
              placeholder={t("signUp.confirmPasswordPlaceholder")}
            />
            {errors.confirmPassword && <Text className="text-danger text-sm -mt-2 mb-2">{errors.confirmPassword}</Text>}

            <Input
              label={t("signUp.displayName")}
              value={displayName}
              onChangeText={(v: string) => {
                setDN(v);
                if (errors.display_name) setErrors({ ...errors, display_name: undefined });
              }}
              placeholder={t("signUp.displayNameHint")}
            />
            {errors.display_name && <Text className="text-danger text-sm -mt-2 mb-2">{errors.display_name}</Text>}

            {/* Terms & Privacy consent */}
            <Pressable
              onPress={() => setAgreed(!agreed)}
              style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 14, gap: 10 }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: agreed }}
              accessibilityLabel={t("signUp.agreeTerms")}
            >
              <Ionicons
                name={agreed ? "checkbox" : "square-outline"}
                size={22}
                color={agreed ? "#0FA3B1" : "#9CA3AF"}
                style={{ marginTop: 1 }}
              />
              <Text style={{ flex: 1, fontSize: 13, color: "#6B7280", lineHeight: 18 }}>
                {t("signUp.agreePrefix")}{" "}
                <Text
                  style={{ color: "#0FA3B1", fontWeight: "600" }}
                  onPress={() => router.push("/legal/terms")}
                >
                  {t("signUp.termsLink")}
                </Text>
                {" & "}
                <Text
                  style={{ color: "#0FA3B1", fontWeight: "600" }}
                  onPress={() => router.push("/legal/privacy")}
                >
                  {t("signUp.privacyLink")}
                </Text>
              </Text>
            </Pressable>

            {errors.non_field_errors || errors.detail ? (
              <View className="bg-danger/10 rounded-xl px-4 py-3 mb-4">
                <Text className="text-danger text-sm">{errors.non_field_errors ?? errors.detail}</Text>
              </View>
            ) : null}

            <View className="h-2" />
            <Button title={loading ? t("signUp.loading") : t("signUp.button")} onPress={onSignUp} disabled={loading} />

            <View className="mt-6 flex-row items-center justify-center">
              <Text className="text-ink-500 mr-1">{t("signUp.haveAccount")}</Text>
              <Link href="/(auth)/sign-in">
                <Text className="text-accent font-medium">{t("signIn.button")}</Text>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
