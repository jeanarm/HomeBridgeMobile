// app/(tabs)/profile.tsx
import React, { useCallback } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  Pressable,
  Image,
  ScrollView,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import { useMe } from "../../src/features/profiles";

export default function Profile() {
  // Hooks must be at the top, same order every render
  const { data, isLoading, refetch } = useMe();

  // Keep fresh when screen gains focus
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  // Derive values with safe fallbacks (no hooks here)
  const avatar = data?.avatar ?? null;
  const name = data?.display_name || "—";
  const country = data?.country_of_origin || "—";
  const city = data?.current_city || "—";
  const profession = data?.profession || "—";
  const langs = Array.isArray(data?.languages) ? data!.languages : [];
  const bio = (data?.bio || "").trim();

  const initials = (name || "?")
    .split(" ")
    .map((s) => s.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-sand-50">
        <ActivityIndicator />
      </View>
    );
  }
  if (!data) return null;

  return (
    <ScrollView className="flex-1 bg-sand-50" contentContainerStyle={{ padding: 20 }}>
      {/* Avatar + name */}
      <View className="items-center">
        <View
          className="rounded-full bg-accent/15 items-center justify-center overflow-hidden border border-accent/20"
          style={{ width: 110, height: 110, borderRadius: 55 }}
        >
          {avatar ? (
            <Image source={{ uri: avatar }} style={{ width: "100%", height: "100%" }} />
          ) : (
            <Text className="text-accent font-extrabold text-2xl">{initials}</Text>
          )}
        </View>

        <Text className="text-2xl font-extrabold text-ink-900 mt-3 text-center" numberOfLines={1}>
          {name}
        </Text>

        {/* Country • City in teal */}
        <Text className="text-accent mt-1 text-sm text-center" numberOfLines={1}>
          {country} • {city}
        </Text>
      </View>

      {/* Inline info (no white container) */}
      <View className="mt-8">
        <Field label="Profession" value={profession} />

        <Field
          label="Languages"
          value={
            langs.length ? (
              <View className="flex-row flex-wrap mt-1">
                {langs.map((lg, idx) => (
                  <View
                    key={`${lg}-${idx}`}
                    className="bg-accent/10 border border-accent/40 rounded-xl px-2 py-1 mr-2 mb-2"
                  >
                    <Text className="text-accent text-xs">{lg}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text className="text-ink-900 mt-1">—</Text>
            )
          }
        />

        <Field
          label="Bio"
          value={<Text className="text-ink-900 mt-1">{bio.length ? bio : "—"}</Text>}
        />
      </View>

      {/* Edit */}
      <Pressable
        onPress={() => router.push("/profile/edit")}
        className="mt-6 bg-primary rounded-xl py-3 items-center"
      >
        <Text className="text-white font-semibold">Edit Profile</Text>
      </Pressable>
    </ScrollView>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: string | React.ReactNode; // <-- use React.ReactNode instead of JSX.Element
}) {
  return (
    <View className="w-full mb-4">
      <Text className="text-ink-800 font-semibold">{label}</Text>
      {typeof value === "string" ? (
        <Text className="text-ink-900 mt-1">{value || "—"}</Text>
      ) : (
        value
      )}
    </View>
  );
}