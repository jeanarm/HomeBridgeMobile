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
import { ListSkeleton } from "../../src/components/Skeleton";

type Conversation = {
  id: string;
  other_user?: {
    id: number;
    username: string;
    display_name?: string;
    avatar?: string | null;
  } | null;
  is_group?: boolean;
  group_name?: string;
  group_avatar?: string | null;
  last_message_at: string | null;
  unread_count: number;
  last_message_preview?: string | null;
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create new group"
            accessibilityHint="Opens the group creation screen"
            onPress={() => router.push("/group/create")}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.9)", borderWidth: 1, borderColor: "#FFE9D6", alignItems: "center", justifyContent: "center" })}
          >
            <Ionicons name="people-outline" size={20} color="#0FA3B1" />
          </Pressable>
        </View>
      </LinearGradient>
    ),
    [t]
  );

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-sand-50">
        {Header}
        <ListSkeleton count={6} type="message" />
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
  const isGroup = !!c.is_group;
  const name = isGroup ? (c.group_name || "Group") : (c.other_user?.display_name || c.other_user?.username || "User");
  const initials = initialsFrom(name);
  const avatar = isGroup ? c.group_avatar : c.other_user?.avatar;
  const otherId = c.other_user?.id;
  const preview = truncate(c.last_message_preview, 48);
  const hasUnread = c.unread_count > 0;

  const onOpen = () => router.push(`/chat/${c.id}`);

  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportReason, setReportReason] = useState("");

  const onBlock = async () => {
    if (!otherId) return;
    Alert.alert(t("messages.blockUser"), `Block ${name}?`, [
      { text: t("messages.cancel"), style: "cancel" },
      {
        text: t("messages.block"),
        style: "destructive",
        onPress: async () => {
          await blockUser(otherId);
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
    if (!otherId) return;
    await reportUser(otherId, reportReason.trim());
    setReportModalVisible(false);
    setReportReason("");
    Alert.alert(t("messages.done"), t("messages.reportSuccess"));
  };

  const renderLeft = () => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Report ${name}`}
      onPress={onReport}
      style={{ flex: 1, backgroundColor: "#F59E0B", justifyContent: "center", paddingHorizontal: 20, borderTopLeftRadius: 14, borderBottomLeftRadius: 14 }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Ionicons name="flag-outline" size={18} color="white" />
        <Text style={{ color: "#FFF", fontWeight: "600", marginLeft: 8, fontSize: 14 }}>{t("messages.report")}</Text>
      </View>
    </Pressable>
  );

  const renderRight = () => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Block ${name}`}
      onPress={onBlock}
      style={{ flex: 1, backgroundColor: "#DC2626", justifyContent: "center", alignItems: "flex-end", paddingHorizontal: 20, borderTopRightRadius: 14, borderBottomRightRadius: 14 }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Text style={{ color: "#FFF", fontWeight: "600", marginRight: 8, fontSize: 14 }}>{t("messages.block")}</Text>
        <Ionicons name="ban-outline" size={18} color="white" />
      </View>
    </Pressable>
  );

  return (
    <>
      <Swipeable renderLeftActions={isGroup ? undefined : renderLeft} renderRightActions={isGroup ? undefined : renderRight}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Conversation with ${name}${hasUnread ? `, ${c.unread_count} unread` : ""}`}
          accessibilityHint="Opens the conversation"
          onPress={onOpen}
          className={`bg-white rounded-2xl px-4 py-3.5 border ${hasUnread ? "border-accent/30" : "border-sand-200"} shadow-sm`}
          style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
        >
          <View className="flex-row items-center">
            <View className={`h-13 w-13 rounded-full items-center justify-center overflow-hidden mr-3 border-2 ${hasUnread ? "border-accent/40 bg-accent/15" : "border-sand-200 bg-sand-100"}`} style={{ width: 52, height: 52, borderRadius: 26 }}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={{ width: "100%", height: "100%" }} />
              ) : isGroup ? (
                <Ionicons name="people" size={22} color={hasUnread ? "#0FA3B1" : "#9CA3AF"} />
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
                accessibilityLabel="Report reason"
                accessibilityHint="Describe why you are reporting this user"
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
                  accessibilityRole="button"
                  accessibilityLabel="Cancel report"
                  onPress={() => setReportModalVisible(false)}
                  className="px-5 py-2.5 rounded-xl"
                >
                  <Text className="text-ink-500 font-medium">{t("messages.cancel")}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Submit report"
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
