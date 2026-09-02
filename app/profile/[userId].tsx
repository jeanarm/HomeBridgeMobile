import { useState, useEffect } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { View, Text, ActivityIndicator, Pressable, Image, ScrollView, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useProfileDetail } from "../../src/features/profiles";
import { useStartConversation } from "../../src/features/messaging";
import { blockUser, unblockUser, reportUser, listBlocked } from "../../src/api/endpoints";
import { useQueryClient } from "@tanstack/react-query";
import { useT } from "../../src/i18n";
import { hapticLight, hapticSuccess, hapticWarning } from "../../src/utils/haptics";

function getInitials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map((s) => s.charAt(0)).slice(0, 2).join("").toUpperCase();
}

export default function PublicProfile() {
  const { t } = useT();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const id = Number(userId);
  const { data, isLoading } = useProfileDetail(id);
  const { mutateAsync: start, isPending } = useStartConversation();
  const qc = useQueryClient();
  const [isBlocked, setIsBlocked] = useState(false);

  // Check if this user is blocked
  useEffect(() => {
    (async () => {
      try {
        const blocked = await listBlocked();
        if (Array.isArray(blocked)) {
          setIsBlocked(blocked.some((b: any) => b.blocked_user?.id === id));
        }
      } catch (e: any) {
        if (__DEV__) console.log("Failed to check blocked status:", e?.message);
      }
    })();
  }, [id]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/discovery");
  };

  if (isLoading || !data) {
    return (
      <View style={st.center}>
        <ActivityIndicator color="#0FA3B1" />
      </View>
    );
  }

  const onMessage = async () => {
    const convo = await start(id);
    router.replace(`/chat/${convo.id}`);
  };

  const onReport = () => {
    Alert.alert(t("messages.report"), t("messages.reportHint"), [
      { text: t("messages.cancel"), style: "cancel" },
      {
        text: t("messages.report"),
        onPress: async () => {
          try {
            await reportUser(id, "inappropriate");
            Alert.alert(t("messages.done"), t("messages.reportSuccess"));
          } catch (e: any) {
            Alert.alert("Error", e?.response?.data?.detail || "Failed to submit report.");
          }
        },
      },
    ]);
  };

  const onBlockToggle = () => {
    hapticWarning();
    if (isBlocked) {
      Alert.alert("Unblock", `Unblock ${data.display_name}?`, [
        { text: t("messages.cancel"), style: "cancel" },
        {
          text: "Unblock",
          onPress: async () => {
            try {
              await unblockUser(id);
              setIsBlocked(false);
              qc.invalidateQueries({ queryKey: ["profiles"] });
              qc.invalidateQueries({ queryKey: ["blocked"] });
            } catch (e: any) {
              Alert.alert("Error", e?.response?.data?.detail || "Failed to unblock user.");
            }
          },
        },
      ]);
    } else {
      Alert.alert(t("messages.blockUser"), `${t("messages.block")} ${data.display_name}?`, [
        { text: t("messages.cancel"), style: "cancel" },
        {
          text: t("messages.block"),
          style: "destructive",
          onPress: async () => {
            try {
              await blockUser(id);
              setIsBlocked(true);
              qc.invalidateQueries({ queryKey: ["profiles"] });
              qc.invalidateQueries({ queryKey: ["blocked"] });
            } catch (e: any) {
              Alert.alert("Error", e?.response?.data?.detail || "Failed to block user.");
            }
          },
        },
      ]);
    }
  };

  const initials = getInitials(data.display_name);
  const langs = Array.isArray(data.languages) ? data.languages : [];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#FFF7EE" }} contentContainerStyle={{ paddingBottom: 120 }}>
      {/* Back + actions header */}
      <View style={st.topBar}>
        <Pressable
          onPress={goBack}
          hitSlop={12}
          style={({ pressed }) => [st.iconBtn, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
        </Pressable>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Pressable
            onPress={onReport}
            hitSlop={8}
            style={({ pressed }) => [st.iconBtn, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons name="flag-outline" size={18} color="#D97706" />
          </Pressable>
          <Pressable
            onPress={onBlockToggle}
            hitSlop={8}
            style={({ pressed }) => [st.iconBtn, isBlocked && { backgroundColor: "#DC2626", borderColor: "#DC2626" }, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons name={isBlocked ? "ban" : "ban-outline"} size={18} color={isBlocked ? "#FFF" : "#DC2626"} />
          </Pressable>
        </View>
      </View>

      {/* Profile card */}
      <LinearGradient
        colors={["#FFF7EE", "#E6F7F9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={st.profileCard}
      >
        <View style={st.avatar}>
          {data.avatar ? (
            <Image source={{ uri: data.avatar }} style={{ width: "100%", height: "100%" }} />
          ) : (
            <Text style={{ color: "#0FA3B1", fontWeight: "800", fontSize: 26 }}>{initials}</Text>
          )}
        </View>
        <Text style={st.name}>{data.display_name}</Text>
        {(data.profession || data.current_city) && (
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 6, flexWrap: "wrap", justifyContent: "center", paddingHorizontal: 24 }}>
            {data.profession && (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="briefcase-outline" size={13} color="#4B5563" />
                <Text style={{ color: "#4B5563", fontSize: 14, marginLeft: 4 }}>{data.profession}</Text>
              </View>
            )}
            {data.profession && data.current_city && (
              <Text style={{ color: "#9CA3AF", marginHorizontal: 8 }}>{"\u00B7"}</Text>
            )}
            {data.current_city && (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="location-outline" size={13} color="#0FA3B1" />
                <Text style={{ color: "#0FA3B1", fontSize: 14, marginLeft: 4 }}>{data.current_city}</Text>
              </View>
            )}
          </View>
        )}
      </LinearGradient>

      <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
        {/* Languages */}
        {langs.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
            {langs.map((lg: string, idx: number) => (
              <View key={`${lg}-${idx}`} style={st.tag}>
                <Text style={{ color: "#0FA3B1", fontSize: 13, fontWeight: "500" }}>{lg}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Bio */}
        {!!data.bio && (
          <View style={st.card}>
            <Text style={{ color: "#1F2A37", fontWeight: "600", fontSize: 14, marginBottom: 6 }}>{t("publicProfile.about")}</Text>
            <Text style={{ color: "#0E1B2A", fontSize: 15, lineHeight: 22 }}>{data.bio}</Text>
          </View>
        )}

        {/* Message button */}
        <Pressable
          onPress={onMessage}
          disabled={isPending}
          style={({ pressed }) => ({
            backgroundColor: isPending ? "rgba(255,107,61,0.5)" : "#FF6B3D",
            borderRadius: 16, paddingVertical: 16, alignItems: "center",
            opacity: pressed && !isPending ? 0.85 : 1, marginTop: 4,
          })}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="chatbubble-outline" size={18} color="white" />
            <Text style={{ color: "#FFF", fontWeight: "600", marginLeft: 8, fontSize: 16 }}>
              {isPending ? t("publicProfile.opening") : t("publicProfile.sendMessage")}
            </Text>
          </View>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  center: { flex: 1, backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center" },
  topBar: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 8,
  },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)", borderWidth: 1, borderColor: "#FFE9D6",
    alignItems: "center", justifyContent: "center",
  },
  profileCard: {
    alignItems: "center", paddingTop: 16, paddingBottom: 28,
    marginHorizontal: 16, borderRadius: 24,
  },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: "#FFF", alignItems: "center", justifyContent: "center",
    overflow: "hidden", borderWidth: 3, borderColor: "rgba(15,163,177,0.25)",
  },
  name: { fontSize: 24, fontWeight: "800", color: "#0E1B2A", marginTop: 14, textAlign: "center", paddingHorizontal: 24 },
  tag: {
    backgroundColor: "rgba(15,163,177,0.08)", borderWidth: 1, borderColor: "rgba(15,163,177,0.2)",
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 5,
  },
  card: {
    backgroundColor: "#FFF", borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14,
    borderWidth: 1, borderColor: "#FFE9D6", marginBottom: 16,
  },
});
