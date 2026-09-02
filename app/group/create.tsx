import { useState, useEffect } from "react";
import {
  View, Text, TextInput, Pressable, FlatList, Image, Alert, StyleSheet, Platform,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { listProfiles, createGroup } from "../../src/api/endpoints";
import { useT } from "../../src/i18n";

type User = {
  user_id: number;
  display_name: string;
  avatar?: string | null;
};

function getInitials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map((s) => s.charAt(0)).slice(0, 2).join("").toUpperCase();
}

export default function CreateGroup() {
  const { t, lang } = useT();
  const [name, setName] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await listProfiles({});
        setUsers(data.map((p: any) => ({ user_id: p.user_id, display_name: p.display_name, avatar: p.avatar })));
      } catch (e: any) {
        Alert.alert(t("common.error"), t("group.loadUsersError"));
      }
    })();
  }, []);

  const toggle = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onCreate = async () => {
    if (!name.trim()) { Alert.alert(t("group.nameRequired")); return; }
    if (selected.size === 0) { Alert.alert(t("group.membersRequired")); return; }
    setCreating(true);
    try {
      const convo = await createGroup(name.trim(), Array.from(selected));
      router.replace(`/chat/${convo.id}`);
    } catch (e: any) {
      Alert.alert(t("common.error"), e?.message || t("group.createError"));
    } finally {
      setCreating(false);
    }
  };

  return (
    <View style={st.root}>
      {/* Header */}
      <View style={st.header}>
        <Pressable
          onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/messages")}
          style={({ pressed }) => [st.backBtn, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
        </Pressable>
        <Text style={st.title}>{t("group.title")}</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Group name input */}
      <View style={st.nameRow}>
        <View style={st.groupIcon}>
          <Ionicons name="people" size={22} color="#0FA3B1" />
        </View>
        <TextInput
          style={st.nameInput}
          value={name}
          onChangeText={setName}
          placeholder={t("group.namePlaceholder")}
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <Text style={st.sectionLabel}>
        {`${t("group.membersLabel")} (${selected.size} ${t("group.selectedSuffix")})`}
      </Text>

      {/* User list */}
      <FlatList
        data={users}
        keyExtractor={(u) => String(u.user_id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        renderItem={({ item }) => {
          const isSelected = selected.has(item.user_id);
          return (
            <Pressable
              onPress={() => toggle(item.user_id)}
              style={({ pressed }) => [st.userRow, isSelected && st.userRowSelected, { opacity: pressed ? 0.9 : 1 }]}
            >
              <View style={[st.userAvatar, isSelected && { borderColor: "#0FA3B1" }]}>
                {item.avatar ? (
                  <Image source={{ uri: item.avatar }} style={{ width: "100%", height: "100%" }} />
                ) : (
                  <Text style={{ color: isSelected ? "#0FA3B1" : "#9CA3AF", fontWeight: "700", fontSize: 12 }}>
                    {getInitials(item.display_name)}
                  </Text>
                )}
              </View>
              <Text style={[st.userName, isSelected && { color: "#0E1B2A", fontWeight: "600" }]}>
                {item.display_name}
              </Text>
              <View style={[st.check, isSelected && st.checkSelected]}>
                {isSelected && <Ionicons name="checkmark" size={14} color="white" />}
              </View>
            </Pressable>
          );
        }}
      />

      {/* Create button */}
      <View style={st.footer}>
        <Pressable
          onPress={onCreate}
          disabled={creating}
          style={({ pressed }) => [st.createBtn, { opacity: creating ? 0.5 : pressed ? 0.85 : 1 }]}
        >
          <Ionicons name="people" size={18} color="white" />
          <Text style={st.createText}>
            {creating ? t("group.creating") : t("group.createButton")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// Styles

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFF7EE" },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16, paddingTop: Platform.OS === "ios" ? 56 : 16, paddingBottom: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)", borderWidth: 1, borderColor: "#FFE9D6",
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 18, fontWeight: "700", color: "#0E1B2A" },
  nameRow: {
    flexDirection: "row", alignItems: "center", marginHorizontal: 16,
    backgroundColor: "#FFF", borderRadius: 16, borderWidth: 1, borderColor: "#FFE9D6",
    paddingHorizontal: 14, marginBottom: 16,
  },
  groupIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(15,163,177,0.1)", alignItems: "center", justifyContent: "center", marginRight: 10,
  },
  nameInput: { flex: 1, paddingVertical: 14, fontSize: 16, color: "#0E1B2A" },
  sectionLabel: {
    fontSize: 13, fontWeight: "600", color: "#4B5563",
    paddingHorizontal: 20, marginBottom: 10,
  },
  userRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#FFF", borderRadius: 14, borderWidth: 1, borderColor: "#FFE9D6",
    paddingHorizontal: 14, paddingVertical: 12, marginBottom: 8,
  },
  userRowSelected: { borderColor: "#0FA3B1", backgroundColor: "rgba(15,163,177,0.04)" },
  userAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center",
    overflow: "hidden", borderWidth: 2, borderColor: "#FFE9D6", marginRight: 12,
  },
  userName: { flex: 1, fontSize: 15, color: "#4B5563" },
  check: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: "#D1D5DB", alignItems: "center", justifyContent: "center",
  },
  checkSelected: { backgroundColor: "#0FA3B1", borderColor: "#0FA3B1" },
  footer: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    paddingHorizontal: 16, paddingBottom: Platform.OS === "ios" ? 34 : 16, paddingTop: 12,
    backgroundColor: "#FFF7EE",
  },
  createBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    backgroundColor: "#0FA3B1", borderRadius: 16, paddingVertical: 16,
  },
  createText: { color: "#FFF", fontWeight: "600", fontSize: 16, marginLeft: 8 },
});
