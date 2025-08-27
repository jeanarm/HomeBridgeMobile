import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useLocalSearchParams } from "expo-router";
import {
  View, FlatList, Text, TextInput, Pressable, KeyboardAvoidingView, Platform,
  ActivityIndicator, LayoutChangeEvent, Image,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useMarkRead, useMessages, useSendMessage } from "../../src/features/messaging";
import { authMe } from "../../src/api/endpoints";
import { useQueryClient } from "@tanstack/react-query";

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
  const { cid } = useLocalSearchParams<{ cid: string }>();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const listRef = useRef<FlatList<Msg>>(null);

  const { data: rawData, isLoading } = useMessages(String(cid));
  const { mutate: mark } = useMarkRead(String(cid));
  const { mutateAsync: send, isPending: sending } = useSendMessage(String(cid));

  const [myId, setMyId] = useState<number | null>(null);
  const [myUsername, setMyUsername] = useState<string>("");
  const [text, setText] = useState("");
  const [inputH, setInputH] = useState(60);

  // who am I? (id + username)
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

  // mark read & refresh counters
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
    return (ou?.display_name || ou?.username || "Conversation") as string;
  }, [otherUser]);

  const onBarLayout = (e: LayoutChangeEvent) => {
    const h = Math.max(56, Math.round(e.nativeEvent.layout.height));
    if (h !== inputH) setInputH(h);
  };
  const scrollToEnd = () => listRef.current?.scrollToEnd({ animated: true });

  const onSend = async () => {
    const t = text.trim();
    if (!t || sending) return;
    setText("");
    try {
      await send(t);
      setTimeout(scrollToEnd, 50);
      qc.invalidateQueries({ queryKey: ["conversations"] });
    } catch {}
  };

  const renderItem = ({ item }: { item: Msg }) => {
    const mine = isMine(item);
    const when = formatMessageTime(item.created_at);
    const s = item.sender;
    const sName = s?.display_name || s?.username || "User";
    const initials = getInitials(sName);

    return (
      <View className={`mb-3 px-2 ${mine ? "items-end" : "items-start"}`}>
        <View className={`flex-row ${mine ? "flex-row-reverse" : "flex-row"} items-end max-w-[85%]`}>
          {!mine && (
            <View className="h-8 w-8 rounded-full bg-orange-500/20 items-center justify-center overflow-hidden mr-2 border border-orange-500/30">
              {s?.avatar ? (
                <Image source={{ uri: s.avatar }} style={{ width: "100%", height: "100%" }} />
              ) : (
                <Text className="text-orange-600 font-bold text-xs">{initials}</Text>
              )}
            </View>
          )}
          <View
            className={`px-3 py-2 rounded-2xl ${mine ? "bg-teal-500" : "bg-orange-500"}`}
            style={{ borderTopLeftRadius: mine ? 16 : 6, borderTopRightRadius: mine ? 6 : 16 }}
          >
            <Text className="text-white">{item.body}</Text>
          </View>
        </View>
        {when ? (
          <Text className={`text-xs text-black mt-1 ${mine ? "text-right" : "text-left"} ${!mine ? "ml-10" : ""}`}>
            {when}
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-sand-50">
      <LinearGradient colors={["#FFF7EE", "#E6F7F9"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="px-5 pb-4 pt-2">
        <View className="flex-row items-center">
          {otherUser && (
            <View className="h-10 w-10 rounded-full bg-orange-500/20 items-center justify-center overflow-hidden mr-3 border border-orange-500/30">
              {otherUser.avatar ? (
                <Image source={{ uri: otherUser.avatar }} style={{ width: "100%", height: "100%" }} />
              ) : (
                <Text className="text-orange-600 font-bold text-sm">
                  {getInitials(otherUser.display_name || otherUser.username)}
                </Text>
              )}
            </View>
          )}
          <View className="flex-1">
            <Text className="text-[18px] font-bold text-ink-900" numberOfLines={1}>{title}</Text>
            <Text className="text-ink-500 text-xs mt-0.5">Messages are private</Text>
          </View>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.select({ ios: "padding", android: "height" })}
        keyboardVerticalOffset={insets.top + 8}
      >
        {isLoading ? (
          <View className="flex-1 items-center justify-center"><ActivityIndicator /></View>
        ) : (
          <FlatList
            ref={listRef}
            data={msgs}
            keyExtractor={(m) => m.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: inputH + 12 }}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={scrollToEnd}
            onLayout={scrollToEnd}
          />
        )}

        <View onLayout={onBarLayout} className="flex-row items-center gap-2 p-3 border-t border-sand-200 bg-white">
          <TextInput
            className="flex-1 border border-sand-200 rounded-full px-4 py-3 bg-white"
            value={text}
            onChangeText={setText}
            placeholder="Type a message…"
            returnKeyType="send"
            blurOnSubmit={false}
            onSubmitEditing={onSend}
          />
          <Pressable
            onPress={onSend}
            hitSlop={10}
            disabled={sending || !text.trim()}
            className={`rounded-full px-4 py-3 ${sending || !text.trim() ? "bg-primary/50" : "bg-primary"}`}
          >
            <Text className="text-white font-semibold">{sending ? "…" : "Send"}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <View className="absolute -bottom-16 -right-14 h-40 w-40 rounded-full bg-accent/10" />
      <View className="absolute -top-10 -left-16 h-48 w-48 rounded-full bg-primary/5" />
    </SafeAreaView>
  );
}