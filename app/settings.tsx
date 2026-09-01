import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Switch,
  Alert,
  Linking,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useQueryClient } from "@tanstack/react-query";
import { useT } from "../src/i18n";
import { deleteAccount, exportData } from "../src/api/endpoints";
import Constants from "expo-constants";

export default function SettingsScreen() {
  const { t, lang, setLang } = useT();
  const qc = useQueryClient();
  const [notifications, setNotifications] = useState(true);
  const [hideLocation, setHideLocation] = useState(false);
  const [exporting, setExporting] = useState(false);

  const version = Constants.expoConfig?.version ?? "1.0.0";

  const onDeleteAccount = () => {
    Alert.prompt(
      t("settings.deleteAccount"),
      "Enter your password to confirm account deletion. This action cannot be undone.",
      [
        { text: t("messages.cancel"), style: "cancel" },
        {
          text: t("settings.deleteAccount"),
          style: "destructive",
          onPress: async (password?: string) => {
            if (!password) {
              Alert.alert("Error", "Password is required.");
              return;
            }
            try {
              await deleteAccount(password);
              await SecureStore.deleteItemAsync("access");
              await SecureStore.deleteItemAsync("refresh");
              qc.clear();
              router.replace("/");
            } catch (e: any) {
              const msg =
                e?.response?.data?.detail || "Failed to delete account. Check your password.";
              Alert.alert("Error", msg);
            }
          },
        },
      ],
      "secure-text",
    );
  };

  const onExportData = async () => {
    setExporting(true);
    try {
      const data = await exportData();
      Alert.alert("Data Export", JSON.stringify(data, null, 2).slice(0, 500) + "\n\n...(truncated)");
    } catch {
      Alert.alert("Error", "Failed to export data.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={s.backBtn} hitSlop={10}>
          <Ionicons name="arrow-back" size={22} color="#0E1B2A" />
        </Pressable>
        <Text style={s.topTitle}>{t("settings.title")}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        {/* Language */}
        <Text style={s.sectionTitle}>{t("settings.language")}</Text>
        <View style={s.card}>
          <View style={s.langRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Switch to English"
              accessibilityState={{ selected: lang === "en" }}
              onPress={() => setLang("en")}
              style={({ pressed }) => [
                s.langBtn,
                { backgroundColor: lang === "en" ? "#0FA3B1" : "#FFE9D6", opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={{ fontWeight: "600", fontSize: 14, color: lang === "en" ? "#FFF" : "#1F2A37" }}>
                English
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Switch to French"
              accessibilityState={{ selected: lang === "fr" }}
              onPress={() => setLang("fr")}
              style={({ pressed }) => [
                s.langBtn,
                { backgroundColor: lang === "fr" ? "#0FA3B1" : "#FFE9D6", opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={{ fontWeight: "600", fontSize: 14, color: lang === "fr" ? "#FFF" : "#1F2A37" }}>
                Fran{"\u00E7"}ais
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Notifications */}
        <Text style={s.sectionTitle}>{t("settings.notifications")}</Text>
        <View style={s.card}>
          <View style={s.switchRow}>
            <View style={s.switchLabel}>
              <Ionicons name="notifications-outline" size={20} color="#0FA3B1" />
              <Text style={s.switchText}>{t("settings.notifications")}</Text>
            </View>
            <Switch
              accessibilityRole="switch"
              accessibilityLabel="Toggle notifications"
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: "#FFE9D6", true: "#0FA3B1" }}
              thumbColor="#FFF"
            />
          </View>
        </View>

        {/* Privacy */}
        <Text style={s.sectionTitle}>{t("settings.privacy")}</Text>
        <View style={s.card}>
          <View style={s.switchRow}>
            <View style={s.switchLabel}>
              <Ionicons name="eye-off-outline" size={20} color="#0FA3B1" />
              <Text style={s.switchText}>{t("settings.hideLocation")}</Text>
            </View>
            <Switch
              accessibilityRole="switch"
              accessibilityLabel="Hide location"
              value={hideLocation}
              onValueChange={setHideLocation}
              trackColor={{ false: "#FFE9D6", true: "#0FA3B1" }}
              thumbColor="#FFF"
            />
          </View>
        </View>

        {/* About */}
        <Text style={s.sectionTitle}>{t("settings.about")}</Text>
        <View style={s.card}>
          <View style={s.aboutRow}>
            <Ionicons name="information-circle-outline" size={20} color="#0FA3B1" />
            <Text style={s.aboutLabel}>{t("settings.version")}</Text>
            <Text style={s.aboutValue}>{version}</Text>
          </View>

          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Terms of service"
            accessibilityHint="Opens the terms of service"
            onPress={() => router.push("/legal/terms")}
            style={s.linkRow}
          >
            <Ionicons name="document-text-outline" size={20} color="#0FA3B1" />
            <Text style={s.linkText}>{t("settings.terms")}</Text>
            <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
          </Pressable>

          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Privacy policy"
            accessibilityHint="Opens the privacy policy"
            onPress={() => router.push("/legal/privacy")}
            style={s.linkRow}
          >
            <Ionicons name="shield-checkmark-outline" size={20} color="#0FA3B1" />
            <Text style={s.linkText}>{t("settings.privacyPolicy")}</Text>
            <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
          </Pressable>

          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Contact support"
            accessibilityHint="Opens your email app to send a support message"
            onPress={() => Linking.openURL("mailto:support@belongia.app")}
            style={s.linkRow}
          >
            <Ionicons name="mail-outline" size={20} color="#0FA3B1" />
            <Text style={s.linkText}>{t("settings.support")}</Text>
            <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Export my data"
            onPress={onExportData}
            style={s.linkRow}
          >
            <Ionicons name="download-outline" size={20} color="#0FA3B1" />
            <Text style={s.linkText}>
              {exporting ? "Exporting..." : "Export My Data"}
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
          </Pressable>
        </View>

        {/* Delete Account */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete account"
          accessibilityHint="Permanently deletes your account and all data"
          onPress={onDeleteAccount}
          style={({ pressed }) => [s.deleteBtn, { opacity: pressed ? 0.85 : 1 }]}
        >
          <Ionicons name="trash-outline" size={18} color="#DC2626" />
          <Text style={s.deleteBtnText}>{t("settings.deleteAccount")}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF7EE" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#FFE9D6",
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontSize: 18, fontWeight: "700", color: "#0E1B2A" },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0E1B2A",
    marginTop: 20,
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#FFE9D6",
  },
  langRow: { flexDirection: "row", gap: 10 },
  langBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchLabel: { flexDirection: "row", alignItems: "center", gap: 10 },
  switchText: { color: "#0E1B2A", fontSize: 15, fontWeight: "500" },
  aboutRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
  },
  aboutLabel: { color: "#0E1B2A", fontSize: 15, fontWeight: "500", flex: 1 },
  aboutValue: { color: "#6B7280", fontSize: 14 },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#FFE9D6",
  },
  linkText: { color: "#0E1B2A", fontSize: 15, fontWeight: "500", flex: 1 },
  deleteBtn: {
    marginTop: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(220,38,38,0.3)",
    backgroundColor: "rgba(220,38,38,0.05)",
    gap: 8,
  },
  deleteBtnText: { color: "#DC2626", fontWeight: "600", fontSize: 15 },
});
