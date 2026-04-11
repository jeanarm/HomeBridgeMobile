import { useMemo, useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  Image,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { conversations, blockUser, reportUser } from "../../src/api/endpoints";
import { router, useFocusEffect } from "expo-router";
import { Swipeable } from "react-native-gesture-handler";
import { useT } from "../../src/i18n";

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
  s ? (s.length > max ? s.slice(0, max - 1) + "\u2026" : s) : "";

function initialsFrom(name?: string) {
  if (!name) return "?";
  return name.split(" ").map((s) => s.charAt(0)).slice(0, 2).join("").toUpperCase();
}

function timeAgo(iso?: string | null) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  const diff = Math.max(0, Date.now() - then);
  const m = 60_000, h = 60 * m, d = 24 * h;
  if (diff < 60_000) return "now";
  if (diff < 60 * m) return `${Math.floor(diff / m)}m`;
  if (diff < 24 * h) return `${Math.floor(diff / h)}h`;
  return `${Math.floor(diff / d)}d`;
}

export default function MessagesScreen() {
  const { t } = useT();
  const qc = useQueryClient();

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["conversations"],
    queryFn: conversations,
  });

  useFocusEffect(
    useCallback(() => {
      qc.invalidateQueries({ queryKey: ["conversations"] });
      refetch();
    }, [qc, refetch])
  );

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
        className="px-5 pt-4 pb-5 rounded-b-[28px]"
      >
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-[28px] leading-9 font-extrabold text-ink-900">
              {t("messages.title")}
            </Text>
            <Text className="text-ink-500 mt-0.5 text-sm">{t("messages.subtitle")}</Text>
          </View>
          <View className="h-11 w-11 rounded-full bg-white/90 items-center justify-center border border-sand-200 shadow-sm">
            <Ionicons name="chatbubble-ellipses-outline" size={20} color="#0FA3B1" />
          </View>
        </View>
      </LinearGradient>
    ),
    [t]
  );

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-sand-50">
        {Header}
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#0FA3B1" />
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
        ItemSeparatorComponent={MsgSeparator}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={7}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={refetch}
            tintColor="#0FA3B1"
          />
        }
        renderItem={({ item }) => <ConversationRow c={item} />}
        ListEmptyComponent={
          <View className="mt-16 items-center px-8">
            <View className="h-16 w-16 rounded-full bg-accent/10 items-center justify-center mb-4">
              <Ionicons name="chatbubbles-outline" size={28} color="#0FA3B1" />
            </View>
            <Text className="text-ink-900 font-semibold text-base mb-1">{t("messages.empty")}</Text>
            <Text className="text-ink-400 text-center text-sm">
              {t("messages.emptyHint")}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function MsgSeparator() {
  return <View style={{ height: 10 }} />;
}

function ConversationRow({ c }: { c: Conversation }) {
  const { t } = useT();
  const qc = useQueryClient();
  const name = c.other_user.display_name || c.other_user.username;
  const initials = initialsFrom(name);
  const preview = truncate(c.last_message_preview, 48);
  const hasUnread = c.unread_count > 0;

  const onOpen = () => router.push(`/chat/${c.id}`);

  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportReason, setReportReason] = useState("");

  const onBlock = async () => {
    Alert.alert(t("messages.blockUser"), `Block ${name}?`, [
      { text: t("messages.cancel"), style: "cancel" },
      {
        text: t("messages.block"),
        style: "destructive",
        onPress: async () => {
          await blockUser(c.other_user.id);
          await qc.invalidateQueries({ queryKey: ["conversations"] });
          await qc.invalidateQueries({ queryKey: ["blocked"] });
          Alert.alert(t("messages.done"), t("messages.blocked"));
        },
      },
    ]);
  };

  const onReport = () => setReportModalVisible(true);

  const submitReport = async () => {
    if (!reportReason.trim()) {
      Alert.alert(t("messages.reportReasonRequired"));
      return;
    }
    await reportUser(c.other_user.id, reportReason.trim());
    setReportModalVisible(false);
    setReportReason("");
    Alert.alert(t("messages.done"), t("messages.reportSuccess"));
  };

  const renderLeft = () => (
    <Pressable
      onPress={onReport}
      className="flex-1 bg-warn justify-center px-5 rounded-l-2xl"
    >
      <View className="flex-row items-center">
        <Ionicons name="flag-outline" size={18} color="white" />
        <Text className="text-white font-semibold ml-2 text-sm">{t("messages.report")}</Text>
      </View>
    </Pressable>
  );

  const renderRight = () => (
    <Pressable
      onPress={onBlock}
      className="flex-1 bg-danger justify-center px-5 items-end rounded-r-2xl"
    >
      <View className="flex-row items-center">
        <Text className="text-white font-semibold mr-2 text-sm">{t("messages.block")}</Text>
        <Ionicons name="ban-outline" size={18} color="white" />
      </View>
    </Pressable>
  );

  return (
    <>
      <Swipeable renderLeftActions={renderLeft} renderRightActions={renderRight}>
        <Pressable
          onPress={onOpen}
          className={`bg-white rounded-2xl px-4 py-3.5 border ${hasUnread ? "border-accent/30" : "border-sand-200"} shadow-sm`}
          style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
        >
          <View className="flex-row items-center">
            <View className={`h-13 w-13 rounded-full items-center justify-center overflow-hidden mr-3 border-2 ${hasUnread ? "border-accent/40 bg-accent/15" : "border-sand-200 bg-sand-100"}`} style={{ width: 52, height: 52, borderRadius: 26 }}>
              {c.other_user?.avatar ? (
                <Image source={{ uri: c.other_user.avatar }} style={{ width: "100%", height: "100%" }} />
              ) : (
                <Text className={`font-bold ${hasUnread ? "text-accent" : "text-ink-400"}`}>{initials}</Text>
              )}
            </View>
            <View className="flex-1 pr-2">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <Text
                    className={`text-[15px] ${hasUnread ? "font-bold text-ink-900" : "font-semibold text-ink-700"}`}
                    numberOfLines={1}
                  >
                    {truncate(name, 28)}
                  </Text>
                </View>
                <Text className="text-ink-300 text-[11px] ml-2">
                  {timeAgo(c.last_message_at)}
                </Text>
              </View>
              {preview ? (
                <Text
                  className={`text-[13px] mt-0.5 ${hasUnread ? "text-ink-700" : "text-ink-400"}`}
                  numberOfLines={1}
                >
                  {preview}
                </Text>
              ) : null}
            </View>
            {hasUnread && (
              <View className="min-w-[24px] h-[24px] px-2 rounded-full bg-accent items-center justify-center ml-1">
                <Text className="text-white text-[11px] font-bold">
                  {c.unread_count}
                </Text>
              </View>
            )}
          </View>
        </Pressable>
      </Swipeable>

      {reportModalVisible && (
        <Modal transparent animationType="fade">
          <Pressable
            className="flex-1 bg-black/50 justify-center items-center px-6"
            onPress={() => setReportModalVisible(false)}
          >
            <Pressable className="bg-white p-6 rounded-2xl w-full" onPress={() => {}}>
              <Text className="font-bold text-lg text-ink-900 mb-1">Report {name}</Text>
              <Text className="text-ink-500 text-sm mb-4">{t("messages.reportHint")}</Text>
              <TextInput
                value={reportReason}
                onChangeText={setReportReason}
                placeholder={t("messages.reportPlaceholder")}
                placeholderTextColor="#9CA3AF"
                className="border border-sand-200 rounded-xl px-4 py-3 mb-5 text-ink-900"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
              <View className="flex-row justify-end gap-3">
                <Pressable
                  onPress={() => setReportModalVisible(false)}
                  className="px-5 py-2.5 rounded-xl"
                >
                  <Text className="text-ink-500 font-medium">{t("messages.cancel")}</Text>
                </Pressable>
                <Pressable
                  onPress={submitReport}
                  className="bg-danger px-5 py-2.5 rounded-xl"
                >
                  <Text className="text-white font-semibold">{t("messages.report")}</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      )}
    </>
  );
}
