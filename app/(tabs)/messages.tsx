import { useMemo, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { conversations } from "../../src/api/endpoints";
import { router, useFocusEffect } from "expo-router";

type Conversation = {
  id: string;
  other_user: {
    id: number;
    username: string;
    display_name?: string;
    avatar?: string | null;
  };
  last_message_at: string | null;
  unread_count: number;
  last_message_preview?: string;
};

const truncate = (s: string | undefined | null, max = 40) =>
  s ? (s.length > max ? s.slice(0, max - 1) + "…" : s) : "";

function initialsFrom(name?: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((s) => s.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function timeAgo(iso?: string | null) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  const diff = Math.max(0, Date.now() - then);
  const m = 60_000,
    h = 60 * m,
    d = 24 * h;
  if (diff < 60_000) return "now";
  if (diff < 60 * m) return `${Math.floor(diff / m)}m`;
  if (diff < 24 * h) return `${Math.floor(diff / h)}h`;
  return `${Math.floor(diff / d)}d`;
}

export default function MessagesScreen() {
  const qc = useQueryClient();

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["conversations"],
    queryFn: conversations,
  });

  // Keep the list fresh when the tab/screen regains focus
  useFocusEffect(
    useCallback(() => {
      qc.invalidateQueries({ queryKey: ["conversations"] });
      refetch();
    }, [qc, refetch])
  );

  // Only show conversations that actually have activity (latest msg or unread > 0)
  const list = useMemo<Conversation[]>(() => {
    const raw: Conversation[] = Array.isArray(data) ? (data as any) : [];
    return raw.filter((c) => !!c.last_message_at || c.unread_count > 0);
  }, [data]);

  const Header = useMemo(
    () => (
      <LinearGradient
        colors={["#FFF7EE", "#E6F7F9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="px-5 pt-6 pb-5 rounded-b-[28px]"
      >
        <View className="flex-row items-center justify-between">
          <Text className="text-[28px] leading-8 font-extrabold text-ink-900">
            Conversations
          </Text>
          <View className="h-9 w-9 rounded-full bg-white/90 items-center justify-center border border-sand-200">
            <Ionicons name="chatbubble-ellipses-outline" size={18} color="#0FA3B1" />
          </View>
        </View>
        <Text className="text-ink-500 mt-1">Catch up with people you’ve met</Text>
      </LinearGradient>
    ),
    []
  );

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-sand-50">
        {Header}
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-sand-50">
      <FlatList
        data={list}
        keyExtractor={(c) => c.id}
        ListHeaderComponent={Header}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        ItemSeparatorComponent={() => <View className="h-3" />}
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor="#0FA3B1" />
        }
        renderItem={({ item }) => <ConversationCard c={item} />}
        ListEmptyComponent={
          <View className="mt-10 items-center px-8">
            <Text className="text-ink-400 text-center">
              No conversations yet. Start one from Discovery!
            </Text>
          </View>
        }
      />

      {/* ambient blobs */}
      <View className="absolute -bottom-12 -right-10 h-40 w-40 rounded-full bg-accent/10" />
      <View className="absolute -top-10 -left-12 h-48 w-48 rounded-full bg-primary/5" />
    </SafeAreaView>
  );
}

function ConversationCard({ c }: { c: Conversation }) {
  const name =
    c.other_user.display_name || c.other_user.username || `User #${c.other_user.id}`;
  const initials = initialsFrom(name);
  const preview = truncate(c.last_message_preview, 48);

  const onOpen = () => router.push(`/chat/${c.id}`);

  return (
    <Pressable
      onPress={onOpen}
      className="bg-white rounded-3xl px-4 py-4 border border-sand-200 shadow-sm active:opacity-90"
    >
      <View className="flex-row items-center">
        {/* Avatar */}
        <View className="h-12 w-12 rounded-full bg-accent/15 items-center justify-center overflow-hidden mr-3 border border-accent/20">
          {c.other_user?.avatar ? (
            <Image
              source={{ uri: c.other_user.avatar }}
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <Text className="text-accent font-bold">{initials}</Text>
          )}
        </View>

        {/* Text block */}
        <View className="flex-1 pr-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Text className="text-ink-900 font-semibold text-[16px]" numberOfLines={1}>
                {truncate(name, 28)}
              </Text>
              {/* teal unread dot beside name */}
              {c.unread_count > 0 && <View className="ml-2 h-2 w-2 rounded-full bg-accent" />}
            </View>
            <Text className="text-ink-300 text-[11px] ml-2">{timeAgo(c.last_message_at)}</Text>
          </View>

          {/* Only render preview if the backend provides it */}
          {preview ? (
            <Text className="text-ink-500 text-[12px] mt-0.5" numberOfLines={1}>
              {preview}
            </Text>
          ) : null}
        </View>

        {/* Unread badge */}
        {c.unread_count > 0 && (
          <View className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-primary items-center justify-center ml-1">
            <Text className="text-white text-[11px] font-semibold">{c.unread_count}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}