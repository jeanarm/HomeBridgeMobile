import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useLocalSearchParams, router } from "expo-router";
import {
  View, FlatList, Text, TextInput, Pressable, KeyboardAvoidingView, Platform,
  ActivityIndicator, Image, StyleSheet,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useMarkRead, useMessages, useSendMessage } from "../../src/features/messaging";
import { authMe } from "../../src/api/endpoints";
import { useQueryClient } from "@tanstack/react-query";
import { useT } from "../../src/i18n";

type Msg = {
  id: string;
  body: string;
  created_at: string;
  is_read: boolean;
  sender?: { id: number; username?: string; display_name?: string; avatar?: string | null } | null;
};

function getInitials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map((s) => s.charAt(0)).slice(0, 2).join("").toUpperCase();
}

function formatMessageTime(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    const hh = d.getHours().toString().padStart(2, "0");
    const mm = d.getMinutes().toString().padStart(2, "0");
    if (isToday) return `${hh}:${mm}`;
    const mon = d.toLocaleDateString("en-US", { month: "short" });
    return `${mon} ${d.getDate()}, ${hh}:${mm}`;
  } catch {
    return "";
  }
}

export default function ChatScreen() {
  const { t } = useT();
  const { cid } = useLocalSearchParams<{ cid: string }>();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const listRef = useRef<FlatList<Msg>>(null);
  const hasScrolledRef = useRef(false);

  const { data: rawData, isLoading } = useMessages(String(cid));
  const { mutate: mark } = useMarkRead(String(cid));
  const { mutateAsync: send, isPending: sending } = useSendMessage(String(cid));

  const [myId, setMyId] = useState<number | null>(null);
  const [myUsername, setMyUsername] = useState<string>("");
  const [text, setText] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const me = await authMe();
        if (!alive) return;
        if (typeof me?.id === "number") setMyId(me.id);
        if (typeof me?.username === "string") setMyUsername(me.username);
      } catch {}
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!cid) return;
    mark();
    setTimeout(() => qc.invalidateQueries({ queryKey: ["conversations"] }), 150);
  }, [cid, mark, qc]);

  const msgs: Msg[] = Array.isArray(rawData) ? (rawData as Msg[]) : [];

  const isMine = useCallback(
    (m: Msg) => {
      const sid = typeof m.sender?.id === "number" ? m.sender!.id : NaN;
      const su = (m.sender?.username || "").toLowerCase();
      return (myId != null && sid === myId) || (!!myUsername && su === myUsername.toLowerCase());
    },
    [myId, myUsername]
  );

  const otherUser = useMemo(() => msgs.find((m) => m.sender && !isMine(m))?.sender, [msgs, isMine]);

  const title = useMemo<string>(() => {
    const ou = otherUser;
    return (ou?.display_name || ou?.username || t("chat.title")) as string;
  }, [otherUser, t]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/messages");
  };

  const onSend = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setText("");
    try {
      await send(body);
      qc.invalidateQueries({ queryKey: ["conversations"] });
      // Scroll to bottom after sending
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    } catch {}
  };

  // Scroll to bottom on first load
  const handleContentSizeChange = useCallback(() => {
    if (msgs.length > 0) {
      listRef.current?.scrollToEnd({ animated: hasScrolledRef.current });
      hasScrolledRef.current = true;
    }
  }, [msgs.length]);

  const renderItem = useCallback(({ item }: { item: Msg }) => {
    const mine = isMine(item);
    const when = formatMessageTime(item.created_at);
    const s = item.sender;
    const sName = s?.display_name || s?.username || "User";
    const initials = getInitials(sName);

    return (
      <View style={[st.msgRow, mine ? st.msgRowMine : st.msgRowOther]}>
        <View style={[st.bubbleRow, mine && st.bubbleRowMine]}>
          {!mine && (
            <View style={st.senderAvatar}>
              {s?.avatar ? (
                <Image source={{ uri: s.avatar }} style={st.avatarImg} />
              ) : (
                <Text style={st.avatarText}>{initials}</Text>
              )}
            </View>
          )}
          <View style={[st.bubble, mine ? st.bubbleMine : st.bubbleOther]}>
            <Text style={[st.bubbleText, mine ? st.bubbleTextMine : st.bubbleTextOther]}>
              {item.body}
            </Text>
          </View>
        </View>
        {when ? (
          <Text style={[st.timestamp, mine ? st.timestampMine : st.timestampOther]}>
            {when}
          </Text>
        ) : null}
      </View>
    );
  }, [isMine]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF7EE" }} edges={["top", "left", "right"]}>
      {/* Header */}
      <LinearGradient
        colors={["#FFF7EE", "#E6F7F9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={st.header}
      >
        <Pressable
          onPress={goBack}
          hitSlop={12}
          style={({ pressed }) => [st.backBtn, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
        </Pressable>
        {otherUser && (
          <View style={st.headerAvatar}>
            {otherUser.avatar ? (
              <Image source={{ uri: otherUser.avatar }} style={st.avatarImg} />
            ) : (
              <Text style={{ color: "#FF6B3D", fontWeight: "700", fontSize: 14 }}>
                {getInitials(otherUser.display_name || otherUser.username)}
              </Text>
            )}
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={st.headerTitle} numberOfLines={1}>{title}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
            <Ionicons name="lock-closed" size={10} color="#9CA3AF" />
            <Text style={st.headerSub}>{t("chat.e2e")}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Messages + Input */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.select({ ios: "padding", android: "height" })}
        keyboardVerticalOffset={insets.top + 8}
      >
        {isLoading ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator color="#0FA3B1" />
          </View>
        ) : msgs.length === 0 ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}>
            <View style={st.emptyIcon}>
              <Ionicons name="chatbubble-outline" size={24} color="#9CA3AF" />
            </View>
            <Text style={st.emptyText}>{t("chat.empty")}</Text>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={msgs}
            keyExtractor={(m) => m.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingHorizontal: 4, paddingTop: 12, paddingBottom: 8 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={handleContentSizeChange}
            onLayout={handleContentSizeChange}
            removeClippedSubviews={Platform.OS === "android"}
            maxToRenderPerBatch={15}
            windowSize={11}
            initialNumToRender={20}
          />
        )}

        {/* Input bar */}
        <View style={[st.inputBar, { paddingBottom: Platform.OS === "ios" ? Math.max(insets.bottom, 8) : 8 }]}>
          <TextInput
            style={st.textInput}
            value={text}
            onChangeText={setText}
            placeholder={t("chat.inputPlaceholder")}
            placeholderTextColor="#9CA3AF"
            returnKeyType="send"
            blurOnSubmit={false}
            onSubmitEditing={onSend}
            multiline
          />
          <Pressable
            onPress={onSend}
            hitSlop={8}
            disabled={sending || !text.trim()}
            style={({ pressed }) => [
              st.sendBtn,
              { backgroundColor: sending || !text.trim() ? "rgba(15,163,177,0.25)" : "#0FA3B1" },
              pressed && text.trim() && { opacity: 0.85, transform: [{ scale: 0.93 }] },
            ]}
          >
            <Ionicons name="send" size={16} color="white" style={{ marginLeft: 2 }} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingBottom: 12, paddingTop: 8,
  },
  backBtn: {
    height: 40, width: 40, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "#FFE9D6", marginRight: 12,
  },
  headerAvatar: {
    height: 40, width: 40, borderRadius: 20,
    backgroundColor: "rgba(255,107,61,0.1)",
    alignItems: "center", justifyContent: "center",
    overflow: "hidden", marginRight: 12,
    borderWidth: 1, borderColor: "rgba(255,107,61,0.15)",
  },
  headerTitle: { fontSize: 17, fontWeight: "700", color: "#0E1B2A" },
  headerSub: { color: "#9CA3AF", fontSize: 11, marginLeft: 4 },
  msgRow: { marginBottom: 10, paddingHorizontal: 12 },
  msgRowMine: { alignItems: "flex-end" },
  msgRowOther: { alignItems: "flex-start" },
  bubbleRow: { flexDirection: "row", alignItems: "flex-end", maxWidth: "80%" },
  bubbleRowMine: { flexDirection: "row-reverse" },
  senderAvatar: {
    height: 28, width: 28, borderRadius: 14,
    backgroundColor: "rgba(255,107,61,0.1)",
    alignItems: "center", justifyContent: "center",
    overflow: "hidden", marginRight: 8,
    borderWidth: 1, borderColor: "rgba(255,107,61,0.15)",
  },
  avatarImg: { width: "100%", height: "100%" },
  avatarText: { color: "#FF6B3D", fontWeight: "700", fontSize: 9 },
  bubble: { paddingHorizontal: 14, paddingVertical: 10 },
  bubbleMine: {
    backgroundColor: "#0FA3B1",
    borderRadius: 18, borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18, borderBottomLeftRadius: 4,
    borderWidth: 1, borderColor: "#FFE9D6",
  },
  bubbleText: { fontSize: 15, lineHeight: 21 },
  bubbleTextMine: { color: "#FFFFFF" },
  bubbleTextOther: { color: "#0E1B2A" },
  timestamp: { fontSize: 10, color: "#9CA3AF", marginTop: 2 },
  timestampMine: { textAlign: "right", marginRight: 4 },
  timestampOther: { textAlign: "left", marginLeft: 36 },
  emptyIcon: {
    height: 56, width: 56, borderRadius: 28,
    backgroundColor: "rgba(15,163,177,0.06)",
    alignItems: "center", justifyContent: "center", marginBottom: 12,
  },
  emptyText: { color: "#9CA3AF", textAlign: "center", fontSize: 14, lineHeight: 20 },
  inputBar: {
    flexDirection: "row", alignItems: "flex-end", gap: 8,
    paddingHorizontal: 12, paddingTop: 10,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1, borderTopColor: "#FFE9D6",
  },
  textInput: {
    flex: 1, borderWidth: 1, borderColor: "#FFE9D6",
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: "#FFF7EE", color: "#0E1B2A", fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    height: 44, width: 44, borderRadius: 22,
    alignItems: "center", justifyContent: "center",
  },
});
