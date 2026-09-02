import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import {
  View, FlatList, Text, TextInput, Pressable, KeyboardAvoidingView, Platform,
  ActivityIndicator, Image, StyleSheet, Alert,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useMarkRead, useMessages, useSendMessage } from "../../src/features/messaging";
import { authMe, conversations as fetchConversations, getGroupMembers, sendImageMessage, editMessage, deleteMessage } from "../../src/api/endpoints";
import { useQueryClient } from "@tanstack/react-query";
import { useT } from "../../src/i18n";
import { hapticLight, hapticSuccess, hapticWarning } from "../../src/utils/haptics";
import { ListSkeleton } from "../../src/components/Skeleton";

type Msg = {
  id: string;
  body: string;
  image?: string | null;
  created_at: string;
  is_read: boolean;
  is_edited?: boolean;
  edited_at?: string | null;
  is_deleted?: boolean;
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
  const { t, lang } = useT();
  const { cid } = useLocalSearchParams<{ cid: string }>();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const listRef = useRef<FlatList<Msg>>(null);
  const hasScrolledRef = useRef(false);

  const { data: rawData, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useMessages(String(cid));
  const { mutate: mark } = useMarkRead(String(cid));
  const { mutateAsync: send, isPending: sendingText } = useSendMessage(String(cid));
  const [sendingImage, setSendingImage] = useState(false);
  const sending = sendingText || sendingImage;

  const [myId, setMyId] = useState<number | null>(null);
  const [myUsername, setMyUsername] = useState<string>("");
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isGroup, setIsGroup] = useState(false);
  const [groupName, setGroupName] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const me = await authMe();
        if (!alive) return;
        if (typeof me?.id === "number") setMyId(me.id);
        if (typeof me?.username === "string") setMyUsername(me.username);

        // Check if this is a group conversation
        const convos = await fetchConversations();
        const convo = convos.find((c: any) => c.id === cid);
        if (convo?.is_group) {
          setIsGroup(true);
          setGroupName(convo.group_name || "Group");
          // Check admin status
          try {
            const members = await getGroupMembers(String(cid));
            const myMember = members.find((m: any) => m.user?.id === me?.id);
            if (myMember?.is_admin) setIsAdmin(true);
          } catch (e: any) {
            if (__DEV__) console.log("Failed to load group members:", e?.message);
          }
        }
      } catch (e: any) {
        if (__DEV__) console.log("Failed to load user info:", e?.message);
      }
    })();
    return () => { alive = false; };
  }, [cid]);

  useEffect(() => {
    if (!cid) return;
    mark();
    setTimeout(() => qc.invalidateQueries({ queryKey: ["conversations"] }), 150);
  }, [cid, mark, qc]);

  const msgs: Msg[] = useMemo(() => {
    if (!rawData?.pages) return [];
    // Pages are in reverse chronological order (page 1 = newest).
    // Flatten and reverse so oldest messages appear first in the list.
    const all = rawData.pages.flatMap((p: any) => p.results ?? []);
    return all as Msg[];
  }, [rawData]);

  const isMine = useCallback(
    (m: Msg) => {
      const sid = typeof m.sender?.id === "number" ? m.sender!.id : NaN;
      const su = (m.sender?.username || "").toLowerCase();
      return (myId != null && sid === myId) || (!!myUsername && su === myUsername.toLowerCase());
    },
    [myId, myUsername]
  );

  const otherUser = useMemo(() => msgs.find((m) => m.sender && !isMine(m))?.sender, [msgs, isMine]);

  const onLongPressMessage = useCallback((msg: Msg) => {
    if (msg.sender?.id !== myId) return;
    if (msg.is_deleted) return;

    Alert.alert(
      "Message",
      undefined,
      [
        {
          text: "Edit",
          onPress: () => {
            const diff = Date.now() - new Date(msg.created_at).getTime();
            if (diff > 15 * 60 * 1000) {
              Alert.alert("Cannot Edit", "Messages can only be edited within 15 minutes.");
              return;
            }
            Alert.prompt(
              "Edit Message",
              undefined,
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Save",
                  onPress: async (newBody?: string) => {
                    if (!newBody?.trim()) return;
                    try {
                      await editMessage(String(cid), msg.id, newBody.trim());
                      qc.invalidateQueries({ queryKey: ["messages", String(cid)] });
                    } catch (e: any) {
                      Alert.alert("Error", e?.response?.data?.detail || "Failed to edit message.");
                    }
                  },
                },
              ],
              "plain-text",
              msg.body,
            );
          },
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Delete Message",
              "This message will be deleted for everyone.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: async () => {
                    try {
                      await deleteMessage(String(cid), msg.id);
                      qc.invalidateQueries({ queryKey: ["messages", String(cid)] });
                    } catch (e: any) {
                      Alert.alert("Error", e?.response?.data?.detail || "Failed to delete message.");
                    }
                  },
                },
              ],
            );
          },
        },
        { text: "Cancel", style: "cancel" },
      ],
    );
  }, [cid, myId, qc]);

  const title = useMemo<string>(() => {
    if (isGroup && groupName) return groupName;
    const ou = otherUser;
    return (ou?.display_name || ou?.username || t("chat.title")) as string;
  }, [otherUser, t, isGroup, groupName]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/messages");
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets[0]) {
      setImagePreview(result.assets[0].uri);
    }
  };

  const onSend = async () => {
    const body = text.trim();
    if (!body && !imagePreview) return;
    if (sending) return;
    hapticLight();
    const currentImage = imagePreview;
    setText("");
    setImagePreview(null);
    try {
      if (currentImage) {
        setSendingImage(true);
        const uriParts = currentImage.split("/");
        const fileName = uriParts[uriParts.length - 1] || "photo.jpg";
        const ext = fileName.split(".").pop()?.toLowerCase() || "jpg";
        const mimeType = ext === "png" ? "image/png" : "image/jpeg";

        // Optimistically add image message to the cache so it appears instantly
        const msgKey = ["messages", String(cid)];
        const infKey = ["msgs", String(cid)];
        const optimistic = {
          id: `opt-img-${Date.now()}`,
          sender: { id: myId ?? 0, username: myUsername || "me" },
          body: body || "",
          image: currentImage, // local URI shows immediately
          created_at: new Date().toISOString(),
          is_read: true,
        };
        qc.setQueryData(infKey, (old: any) => {
          if (!old?.pages?.length) return old;
          const pages = [...old.pages];
          const lastPage = { ...pages[pages.length - 1] };
          lastPage.results = [...lastPage.results, optimistic];
          pages[pages.length - 1] = lastPage;
          return { ...old, pages };
        });
        setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);

        await sendImageMessage(String(cid), { uri: currentImage, name: fileName, type: mimeType }, body || undefined);
        setSendingImage(false);
        qc.invalidateQueries({ queryKey: infKey });
      } else {
        await send(body);
      }
      qc.invalidateQueries({ queryKey: ["conversations"] });
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (e: any) {
      setSendingImage(false);
      // Remove optimistic message on failure
      qc.invalidateQueries({ queryKey: ["msgs", String(cid)] });
      if (__DEV__) console.error("Send failed:", e?.response?.data || e?.message || e);
      Alert.alert("Error", "Failed to send message. Please try again.");
    }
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
        {/* Sender name for group - shown above the bubble row */}
        {isGroup && !mine && (
          <Text style={st.senderName}>{sName}</Text>
        )}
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
          <Pressable
            accessible={true}
            accessibilityRole="text"
            accessibilityLabel={`${mine ? "You" : sName} said: ${item.is_deleted ? "This message was deleted" : item.body}`}
            style={[st.bubble, mine ? st.bubbleMine : st.bubbleOther]}
            onLongPress={() => onLongPressMessage(item)}
          >
            {item.is_deleted ? (
              <Text style={[st.bubbleText, { fontStyle: "italic", color: "#9CA3AF" }]}>
                This message was deleted
              </Text>
            ) : (
              <>
                {item.body ? (
                  <Text style={[st.bubbleText, mine ? st.bubbleTextMine : st.bubbleTextOther]}>
                    {item.body}
                  </Text>
                ) : null}
                {item.is_edited && (
                  <Text style={{ fontSize: 11, color: mine ? "rgba(255,255,255,0.6)" : "#9CA3AF", marginTop: 2 }}>edited</Text>
                )}
              </>
            )}
            {!item.is_deleted && item.image && (
              <Image
                source={{ uri: item.image }}
                style={{ width: 200, height: 200, borderRadius: 12, marginTop: item.body ? 4 : 0 }}
                resizeMode="cover"
                accessibilityLabel="Shared image"
              />
            )}
          </Pressable>
        </View>
        {when ? (
          <Text style={[st.timestamp, mine ? st.timestampMine : st.timestampOther]}>
            {when}
          </Text>
        ) : null}
      </View>
    );
  }, [isMine, isGroup, onLongPressMessage]);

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
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={goBack}
          hitSlop={12}
          style={({ pressed }) => [st.backBtn, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
        </Pressable>
        {isGroup ? (
          <View style={[st.headerAvatar, { backgroundColor: "rgba(15,163,177,0.1)", borderColor: "rgba(15,163,177,0.2)" }]}>
            <Ionicons name="people" size={20} color="#0FA3B1" />
          </View>
        ) : otherUser ? (
          <View style={st.headerAvatar}>
            {otherUser.avatar ? (
              <Image source={{ uri: otherUser.avatar }} style={st.avatarImg} />
            ) : (
              <Text style={{ color: "#FF6B3D", fontWeight: "700", fontSize: 14 }}>
                {getInitials(otherUser.display_name || otherUser.username)}
              </Text>
            )}
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={st.headerTitle} numberOfLines={1}>{title}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
            <Ionicons name={isGroup ? "people-outline" : "lock-closed"} size={10} color="#9CA3AF" />
            <Text style={st.headerSub}>{isGroup ? (lang === "fr" ? "Groupe" : "Group Chat") : t("chat.e2e")}</Text>
          </View>
        </View>
        {isGroup && isAdmin && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Manage group members"
            onPress={() => router.push(`/group/members?cid=${cid}&name=${encodeURIComponent(title)}`)}
            style={({ pressed }) => [st.backBtn, { marginLeft: 8, opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons name="person-add-outline" size={18} color="#0FA3B1" />
          </Pressable>
        )}
      </LinearGradient>

      {/* Messages + Input */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.select({ ios: "padding", android: "height" })}
        keyboardVerticalOffset={insets.top + 8}
      >
        {isLoading ? (
          <ListSkeleton count={6} type="message" />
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
            ListHeaderComponent={
              hasNextPage ? (
                <View style={{ paddingVertical: 12, alignItems: "center" }}>
                  {isFetchingNextPage ? (
                    <ActivityIndicator size="small" color="#0FA3B1" />
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Load older messages"
                      onPress={() => fetchNextPage()}
                      style={{ paddingVertical: 6, paddingHorizontal: 16, borderRadius: 12, backgroundColor: "rgba(15,163,177,0.08)" }}
                    >
                      <Text style={{ color: "#0FA3B1", fontSize: 13, fontWeight: "600" }}>{t("chat.loadOlder") || "Load older messages"}</Text>
                    </Pressable>
                  )}
                </View>
              ) : null
            }
          />
        )}

        {/* Image preview */}
        {imagePreview && (
          <View style={{ flexDirection: "row", alignItems: "center", padding: 8, backgroundColor: "#FFF", borderTopWidth: 1, borderColor: "#FFE9D6" }}>
            <Image source={{ uri: imagePreview }} style={{ width: 60, height: 60, borderRadius: 8 }} />
            <Pressable onPress={() => setImagePreview(null)} style={{ marginLeft: 8 }}>
              <Ionicons name="close-circle" size={24} color="#DC2626" />
            </Pressable>
          </View>
        )}

        {/* Input bar */}
        <View style={[st.inputBar, { paddingBottom: Platform.OS === "ios" ? Math.max(insets.bottom, 8) : 8 }]}>
          <Pressable
            onPress={pickImage}
            style={{ padding: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Attach image"
          >
            <Ionicons name="image-outline" size={24} color="#0FA3B1" />
          </Pressable>
          <TextInput
            accessibilityLabel="Message input"
            accessibilityHint="Type your message here"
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
            accessibilityRole="button"
            accessibilityLabel="Send message"
            onPress={onSend}
            hitSlop={8}
            disabled={sending || (!text.trim() && !imagePreview)}
            style={({ pressed }) => [
              st.sendBtn,
              { backgroundColor: sending || (!text.trim() && !imagePreview) ? "rgba(15,163,177,0.25)" : "#0FA3B1" },
              pressed && (text.trim() || imagePreview) && { opacity: 0.85, transform: [{ scale: 0.93 }] },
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
  senderName: { fontSize: 12, fontWeight: "700", color: "#0FA3B1", marginBottom: 3, marginLeft: 40 },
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
