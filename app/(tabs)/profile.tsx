import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  Pressable,
  Image,
  ScrollView,
  Alert,
  StyleSheet,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";
import { useQueryClient } from "@tanstack/react-query";
import { useMe } from "../../src/features/profiles";
import { listBlocked, unblockUser, logout } from "../../src/api/endpoints";
import { useT } from "../../src/i18n";

export default function Profile() {
  const { t, lang, setLang } = useT();
  const qc = useQueryClient();
  const { data, isLoading, refetch } = useMe();
  const [blocked, setBlocked] = useState<any[]>([]);

  const onLogout = () => {
    Alert.alert(t("profile.logOut"), t("profile.logOutConfirm"), [
      { text: t("messages.cancel"), style: "cancel" },
      {
        text: t("profile.logOutLower"),
        style: "destructive",
        onPress: async () => {
          try {
            const refresh = await SecureStore.getItemAsync("refresh");
            if (refresh) await logout(refresh);
          } catch {}
          await SecureStore.deleteItemAsync("access");
          await SecureStore.deleteItemAsync("refresh");
          qc.clear();
          router.replace("/");
        },
      },
    ]);
  };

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
      <View style={s.center}>
        <ActivityIndicator color="#0FA3B1" />
      </View>
    );
  }
  if (!data) return null;

  const avatar = data?.avatar ?? null;
  const name = data?.display_name || "\u2014";
  const country = data?.country_of_origin || "\u2014";
  const city = data?.current_city || "\u2014";
  const profession = data?.profession || "\u2014";
  const langs = Array.isArray(data?.languages) ? data!.languages : [];
  const bio = (data?.bio || "").trim();
  const initials = (name || "?").split(" ").map((w) => w.charAt(0)).slice(0, 2).join("").toUpperCase();

  const onUnblock = async (id: number) => {
    await unblockUser(id);
    const b = await listBlocked();
    setBlocked(Array.isArray(b) ? b : []);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#FFF7EE" }}
      contentContainerStyle={{ paddingBottom: 140 }}
    >
      {/* Header */}
      <LinearGradient
        colors={["#FFF7EE", "#E6F7F9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ alignItems: "center", paddingTop: 60, paddingBottom: 28, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}
      >
        <View style={s.avatar}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={{ width: "100%", height: "100%" }} />
          ) : (
            <Text style={{ color: "#0FA3B1", fontWeight: "800", fontSize: 28 }}>{initials}</Text>
          )}
        </View>
        <Text style={{ fontSize: 24, fontWeight: "800", color: "#0E1B2A", marginTop: 14, textAlign: "center", paddingHorizontal: 24 }} numberOfLines={1}>
          {name}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
          <Ionicons name="location-outline" size={14} color="#0FA3B1" />
          <Text style={{ color: "#0FA3B1", fontSize: 14, marginLeft: 4 }}>{country} {"\u00B7"} {city}</Text>
        </View>
      </LinearGradient>

      <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
        {/* Profession */}
        <InfoCard icon="briefcase-outline" label={t("profile.profession")} value={profession} />

        {/* Languages */}
        <View style={s.card}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
            <Ionicons name="language-outline" size={18} color="#0FA3B1" />
            <Text style={s.cardLabel}>{t("profile.languages")}</Text>
          </View>
          {langs.length ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {langs.map((lg, idx) => (
                <View key={`${lg}-${idx}`} style={s.tag}>
                  <Text style={{ color: "#0FA3B1", fontSize: 13, fontWeight: "500" }}>{lg}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={{ color: "#9CA3AF", fontSize: 14 }}>{"\u2014"}</Text>
          )}
        </View>

        {/* Bio */}
        <InfoCard icon="document-text-outline" label={t("profile.bio")} value={bio || "\u2014"} />

        {/* Language toggle */}
        <View style={s.card}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
            <Ionicons name="globe-outline" size={18} color="#0FA3B1" />
            <Text style={s.cardLabel}>{lang === "fr" ? "Langue" : "Language"}</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={() => setLang("en")}
              style={({ pressed }) => [s.langBtn, { backgroundColor: lang === "en" ? "#0FA3B1" : "#FFE9D6", opacity: pressed ? 0.7 : 1 }]}
            >
              <Text style={{ fontWeight: "600", fontSize: 14, color: lang === "en" ? "#FFF" : "#1F2A37" }}>English</Text>
            </Pressable>
            <Pressable
              onPress={() => setLang("fr")}
              style={({ pressed }) => [s.langBtn, { backgroundColor: lang === "fr" ? "#0FA3B1" : "#FFE9D6", opacity: pressed ? 0.7 : 1 }]}
            >
              <Text style={{ fontWeight: "600", fontSize: 14, color: lang === "fr" ? "#FFF" : "#1F2A37" }}>Fran{"\u00E7"}ais</Text>
            </Pressable>
          </View>
        </View>

        {/* Edit Profile */}
        <Pressable
          onPress={() => router.push("/profile/edit")}
          style={({ pressed }) => ({
            marginTop: 16, backgroundColor: "#FF6B3D", borderRadius: 16,
            paddingVertical: 16, alignItems: "center", opacity: pressed ? 0.85 : 1,
          })}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="create-outline" size={18} color="white" />
            <Text style={{ color: "#FFF", fontWeight: "600", marginLeft: 8 }}>{t("profile.editProfile")}</Text>
          </View>
        </Pressable>

        {/* Log Out */}
        <Pressable
          onPress={onLogout}
          style={({ pressed }) => ({
            marginTop: 12, borderWidth: 1, borderColor: "rgba(220,38,38,0.3)",
            backgroundColor: "rgba(220,38,38,0.05)", borderRadius: 16,
            paddingVertical: 16, alignItems: "center", opacity: pressed ? 0.85 : 1,
          })}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="log-out-outline" size={18} color="#DC2626" />
            <Text style={{ color: "#DC2626", fontWeight: "600", marginLeft: 8 }}>{t("profile.logOut")}</Text>
          </View>
        </Pressable>

        {/* Blocked users */}
        {blocked.length > 0 && (
          <View style={{ marginTop: 28 }}>
            <Text style={{ fontSize: 18, fontWeight: "700", color: "#0E1B2A", marginBottom: 12 }}>{t("profile.blockedUsers")}</Text>
            {blocked.map((b) => (
              <View key={b.blocked_user.id} style={s.blockRow}>
                <Text style={{ color: "#1F2A37", fontWeight: "500" }}>{b.blocked_user.username}</Text>
                <Pressable
                  onPress={() => onUnblock(b.blocked_user.id)}
                  style={({ pressed }) => ({ backgroundColor: "rgba(220,38,38,0.1)", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, opacity: pressed ? 0.7 : 1 })}
                >
                  <Text style={{ color: "#DC2626", fontSize: 13, fontWeight: "500" }}>Unblock</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function InfoCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={s.card}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
        <Ionicons name={icon as any} size={18} color="#0FA3B1" />
        <Text style={s.cardLabel}>{label}</Text>
      </View>
      <Text style={{ color: "#0E1B2A", fontSize: 15, lineHeight: 22 }}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center" },
  avatar: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: "#FFF", alignItems: "center", justifyContent: "center",
    overflow: "hidden", borderWidth: 3, borderColor: "rgba(15,163,177,0.25)",
  },
  card: {
    backgroundColor: "#FFF", borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14,
    borderWidth: 1, borderColor: "#FFE9D6", marginBottom: 10,
  },
  cardLabel: { color: "#1F2A37", fontWeight: "600", marginLeft: 8, fontSize: 14 },
  tag: {
    backgroundColor: "rgba(15,163,177,0.08)", borderWidth: 1, borderColor: "rgba(15,163,177,0.2)",
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 5,
  },
  langBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" as const },
  blockRow: {
    flexDirection: "row" as const, justifyContent: "space-between" as const, alignItems: "center" as const,
    backgroundColor: "#FFF", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12,
    marginBottom: 8, borderWidth: 1, borderColor: "#FFE9D6",
  },
});
