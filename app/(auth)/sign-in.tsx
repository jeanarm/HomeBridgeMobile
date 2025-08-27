import { useState } from "react";
import { View, Text, Alert } from "react-native";
import { Link, router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { login, me } from "../../src/api/endpoints";
import Input from "../../src/components/Input";
import Button from "../../src/components/Button";
import type { AxiosError } from "axios";
import { ZodError } from "zod";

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
      detail: `Couldn’t reach the server at ${BASE_URL}. Check API URL, Wi‑Fi/VPN, and that the backend is running.`,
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
  const [username, setU] = useState("");
  const [password, setP] = useState("");
  const [loading, setL] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const validate = () => {
    const err: FieldErrors = {};
    if (!username.trim()) err.username = "Username is required";
    if (!password) err.password = "Password is required";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const onSignIn = async () => {
    if (!validate()) return;
    try {
      setL(true);
      setErrors({});

      const t = await login({ username: username.trim(), password });
      await SecureStore.setItemAsync("access", t.access);
      await SecureStore.setItemAsync("refresh", t.refresh);

      await me();
      router.replace("/(tabs)/discovery");
    } catch (e) {
      const parsed = parseError(e);
      setErrors(parsed);
      Alert.alert("Sign in failed", parsed.detail ?? parsed.non_field_errors ?? "Please try again.");
    } finally {
      setL(false);
    }
  };

  return (
    <View className="flex-1 bg-sand-50">
      <View className="px-6 pt-16">
        <Text className="text-3xl font-extrabold text-ink-900">Welcome to Belongia</Text>
        <Text className="text-ink-500 mt-1">Sign in to continue</Text>
      </View>

      <View className="px-6 mt-8">
        <Input
          label="Username"
          value={username}
          onChangeText={(t: string) => {
            setU(t);
            if (errors.username) setErrors({ ...errors, username: undefined });
          }}
          autoCapitalize="none"
          placeholder="e.g. belonger123"
        />
        {errors.username ? <Text className="text-danger mt-1">{errors.username}</Text> : null}

        <View className="h-4" />

        <Input
          label="Password"
          value={password}
          onChangeText={(t: string) => {
            setP(t);
            if (errors.password) setErrors({ ...errors, password: undefined });
          }}
          secureTextEntry
          placeholder="Your password"
        />
        {errors.password ? <Text className="text-danger mt-1">{errors.password}</Text> : null}

        {errors.non_field_errors || errors.detail ? (
          <Text className="text-danger mt-3">{errors.non_field_errors ?? errors.detail}</Text>
        ) : null}

        <View className="h-6" />
        <Button title={loading ? "Signing in..." : "Sign In"} onPress={onSignIn} disabled={loading} />

        <View className="mt-4 flex-row items-center justify-between">
          <Link href="/(auth)/forgot">
            <Text className="text-accent">Forgot password?</Text>
          </Link>
          <Link href="/(auth)/sign-up">
            <Text className="text-ink-500">Create an account</Text>
          </Link>
        </View>

        <Text className="mt-6 text-xs text-ink-300">API: {BASE_URL}</Text>
      </View>
    </View>
  );
}