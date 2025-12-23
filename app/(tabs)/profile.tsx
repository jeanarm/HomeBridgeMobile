import React, { useCallback, useState } from "react";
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
import { listBlocked, unblockUser } from "../../src/api/endpoints";

export default function Profile() {
  const { data, isLoading, refetch } = useMe();
  const [blocked, setBlocked] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      refetch();
      (async () => {
        try {
          const b = await listBlocked();
          setBlocked(Array.isArray(b) ? b : []);
        } catch {
          setBlocked([]);
        }
      })();
    }, [refetch])
  );

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-sand-50">
        <ActivityIndicator />
      </View>
    );
  }
  if (!data) return null;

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

  const onUnblock = async (id: number) => {
    await unblockUser(id);
    const b = await listBlocked();
    setBlocked(Array.isArray(b) ? b : []);
  };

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
        <Text className="text-accent mt-1 text-sm text-center" numberOfLines={1}>
          {country} • {city}
        </Text>
      </View>

      {/* Info */}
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
        <Field label="Bio" value={<Text className="text-ink-900 mt-1">{bio || "—"}</Text>} />
      </View>

      <Pressable
        onPress={() => router.push("/profile/edit")}
        className="mt-6 bg-primary rounded-xl py-3 items-center"
      >
        <Text className="text-white font-semibold">Edit Profile</Text>
      </Pressable>

      {/* Blocked users */}
      <View className="mt-8">
        <Text className="text-lg font-bold text-ink-900 mb-2">Blocked Users</Text>
        {blocked.length === 0 ? (
          <Text className="text-ink-400">No blocked users</Text>
        ) : (
          blocked.map((b) => (
            <View key={b.blocked_user.id} className="flex-row justify-between items-center mb-2">
              <Text className="text-ink-800">{b.blocked_user.username}</Text>
              <Pressable
                onPress={() => onUnblock(b.blocked_user.id)}
                className="bg-red-500 px-3 py-1 rounded"
              >
                <Text className="text-white">Unblock</Text>
              </Pressable>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

function Field({ label, value }: { label: string; value: string | React.ReactNode }) {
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