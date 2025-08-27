import { useState } from "react";
import { View, Text, Alert } from "react-native";
import { Link, router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { register, login, me, type RegisterBody } from "../../src/api/endpoints";
import Input from "../../src/components/Input";
import Button from "../../src/components/Button";
import type { AxiosError } from "axios";
import { ZodError } from "zod";

type Field = "username" | "email" | "password" | "display_name" | "non_field_errors" | "detail";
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
  if (!err?.response) return { detail: "Couldn’t reach the server. Check API URL or network." };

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
  // required fields only (MVP)
  const [username, setU] = useState("");
  const [email, setE] = useState("");
  const [password, setP] = useState("");
  const [displayName, setDN] = useState("");

  const [loading, setL] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const validate = () => {
    const err: FieldErrors = {};
    if (!username.trim()) err.username = "Username is required";
    if (!email.trim()) err.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) err.email = "Enter a valid email";
    if (password.length < 6) err.password = "Use at least 6 characters";
    if (!displayName.trim()) err.display_name = "Display name is required";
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

    // 1) Register
    try {
      await register(buildPayload());
    } catch (e) {
      const parsed = parseError(e);
      setErrors(parsed);
      Alert.alert("Sign up failed", parsed.detail ?? parsed.non_field_errors ?? "Please check the fields.");
      setL(false);
      return;
    }

    // 2) Login immediately
    try {
      const t = await login({ username: username.trim(), password });
      await SecureStore.setItemAsync("access", t.access);
      await SecureStore.setItemAsync("refresh", t.refresh);
      await me();
      router.replace("/(tabs)/discovery");
    } catch (e) {
      const parsed = parseError(e);
      Alert.alert("Login after sign up failed", parsed.detail ?? parsed.non_field_errors ?? "Try signing in manually.");
    } finally {
      setL(false);
    }
  };

  return (
    <View className="flex-1 bg-sand-50">
      <View className="px-6 pt-16">
        <Text className="text-3xl font-extrabold text-ink-900">Create account</Text>
        <Text className="text-ink-500 mt-1">Join the community abroad</Text>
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
        {errors.username && <Text className="text-danger mt-1">{errors.username}</Text>}

        <View className="h-4" />

        <Input
          label="Email"
          value={email}
          onChangeText={(t: string) => {
            setE(t);
            if (errors.email) setErrors({ ...errors, email: undefined });
          }}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
        />
        {errors.email && <Text className="text-danger mt-1">{errors.email}</Text>}

        <View className="h-4" />

        <Input
          label="Password"
          value={password}
          onChangeText={(t: string) => {
            setP(t);
            if (errors.password) setErrors({ ...errors, password: undefined });
          }}
          secureTextEntry
          placeholder="At least 6 characters"
        />
        {errors.password && <Text className="text-danger mt-1">{errors.password}</Text>}

        <View className="h-4" />

        <Input
          label="Display name"
          value={displayName}
          onChangeText={(t: string) => {
            setDN(t);
            if (errors.display_name) setErrors({ ...errors, display_name: undefined });
          }}
          placeholder="Your name as others will see it"
        />
        {errors.display_name && <Text className="text-danger mt-1">{errors.display_name}</Text>}

        {errors.non_field_errors || errors.detail ? (
          <Text className="text-danger mt-3">{errors.non_field_errors ?? errors.detail}</Text>
        ) : null}

        <View className="h-6" />
        <Button title={loading ? "Creating..." : "Create Account"} onPress={onSignUp} disabled={loading} />

        {/* Back to Sign In */}
        <View className="mt-5 flex-row">
          <Text className="text-ink-500 mr-1">Already have an account?</Text>
          <Link href="/(auth)/sign-in">
            <Text className="text-accent">Back to Sign In</Text>
          </Link>
        </View>
      </View>
    </View>
  );
}