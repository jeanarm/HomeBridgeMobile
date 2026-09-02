import { useState, useEffect } from "react";
import {
  View, Text, Pressable, FlatList, Image, Alert, StyleSheet, Platform, TextInput,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getGroupMembers, listProfiles } from "../../src/api/endpoints";
import { api } from "../../src/api/client";
import { useT } from "../../src/i18n";

type Member = {
  user: { id: number; username: string; display_name?: string; avatar?: string | null };
  is_admin: boolean;
  joined_at: string;
};

type UserOption = {
  user_id: number;
  display_name: string;
  avatar?: string | null;
};

function getInitials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map((s) => s.charAt(0)).slice(0, 2).join("").toUpperCase();
}

export default function GroupMembers() {
  const { t, lang } = useT();
  const { cid, name: groupName } = useLocalSearchParams<{ cid: string; name: string }>();
  const [members, setMembers] = useState<Member[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<UserOption[]>([]);
  const [search, setSearch] = useState("");

  const fetchMembers = async () => {
    try {
      const data = await getGroupMembers(cid!);
      setMembers(Array.isArray(data) ? data : []);
    } catch (e: any) {
      Alert.alert(t("common.error"), t("group.loadMembersError"));
    }
  };

  useEffect(() => { fetchMembers(); }, [cid]);

  const loadAvailableUsers = async () => {
    try {
      const profiles = await listProfiles({});
      const memberIds = new Set(members.map((m) => m.user.id));
      setAvailableUsers(
        profiles
          .filter((p: any) => !memberIds.has(p.user_id))
          .map((p: any) => ({ user_id: p.user_id, display_name: p.display_name, avatar: p.avatar }))
      );
    } catch (e: any) {
      if (__DEV__) console.log("Failed to load available users:", e?.message);
    }
  };

  const onAdd = async (userId: number) => {
    try {
      await api.post(`/api/conversations/groups/${cid}/members/`, { user_id: userId });
      setShowAdd(false);
      fetchMembers();
    } catch (e: any) {
      Alert.alert(t("common.error"), e?.response?.data?.detail || t("group.addMemberError"));
    }
  };

  const onRemove = (member: Member) => {
    Alert.alert(
      t("group.removeMemberTitle"),
      `${t("group.removeAction")} ${member.user.display_name || member.user.username}?`,
      [
        { text: t("messages.cancel"), style: "cancel" },
        {
          text: t("group.removeAction"),
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/api/conversations/groups/${cid}/members/`, { data: { user_id: member.user.id } });
              fetchMembers();
            } catch (e: any) {
              Alert.alert(t("common.error"), e?.response?.data?.detail || t("group.removeMemberError"));
            }
          },
        },
      ]
    );
  };

  const filteredUsers = search
    ? availableUsers.filter((u) => u.display_name.toLowerCase().includes(search.toLowerCase()))
    : availableUsers;

  return (
    <View style={st.root}>
      {/* Header */}
      <View style={st.header}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [st.iconBtn, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
        </Pressable>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={st.title}>{groupName || "Group"}</Text>
          <Text style={st.subtitle}>{members.length} {t("group.membersSuffix")}</Text>
        </View>
        <Pressable
          onPress={() => { setShowAdd(!showAdd); if (!showAdd) loadAvailableUsers(); }}
          style={({ pressed }) => [st.iconBtn, showAdd && { backgroundColor: "#0FA3B1" }, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name={showAdd ? "close" : "person-add-outline"} size={18} color={showAdd ? "#FFF" : "#0FA3B1"} />
        </Pressable>
      </View>

      {/* Add member panel */}
      {showAdd && (
        <View style={st.addPanel}>
          <View style={st.searchBar}>
            <Ionicons name="search" size={16} color="#9CA3AF" />
            <TextInput
              value={search} onChangeText={setSearch}
              placeholder={t("common.search")}
              placeholderTextColor="#9CA3AF"
              style={st.searchInput}
            />
          </View>
          <FlatList
            data={filteredUsers}
            keyExtractor={(u) => String(u.user_id)}
            style={{ maxHeight: 200 }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => onAdd(item.user_id)}
                style={({ pressed }) => [st.addRow, { opacity: pressed ? 0.8 : 1 }]}
              >
                <View style={st.miniAvatar}>
                  {item.avatar ? (
                    <Image source={{ uri: item.avatar }} style={{ width: "100%", height: "100%" }} />
                  ) : (
                    <Text style={{ color: "#0FA3B1", fontWeight: "700", fontSize: 10 }}>{getInitials(item.display_name)}</Text>
                  )}
                </View>
                <Text style={{ flex: 1, fontSize: 14, color: "#0E1B2A" }}>{item.display_name}</Text>
                <Ionicons name="add-circle" size={22} color="#0FA3B1" />
              </Pressable>
            )}
          />
        </View>
      )}

      {/* Members list */}
      <FlatList
        data={members}
        keyExtractor={(m) => String(m.user.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <View style={st.memberRow}>
            <View style={st.memberAvatar}>
              {item.user.avatar ? (
                <Image source={{ uri: item.user.avatar }} style={{ width: "100%", height: "100%" }} />
              ) : (
                <Text style={{ color: "#0FA3B1", fontWeight: "700", fontSize: 14 }}>{getInitials(item.user.display_name || item.user.username)}</Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={st.memberName}>{item.user.display_name || item.user.username}</Text>
              {item.is_admin && (
                <Text style={st.adminBadge}>{"Admin"}</Text>
              )}
            </View>
            {!item.is_admin && (
              <Pressable
                onPress={() => onRemove(item)}
                style={({ pressed }) => [st.removeBtn, { opacity: pressed ? 0.7 : 1 }]}
              >
                <Ionicons name="remove-circle-outline" size={20} color="#DC2626" />
              </Pressable>
            )}
          </View>
        )}
      />
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFF7EE" },
  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingTop: Platform.OS === "ios" ? 56 : 16, paddingBottom: 12,
  },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)", borderWidth: 1, borderColor: "#FFE9D6",
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 18, fontWeight: "700", color: "#0E1B2A" },
  subtitle: { fontSize: 13, color: "#9CA3AF", marginTop: 1 },
  addPanel: {
    backgroundColor: "#FFF", marginHorizontal: 16, borderRadius: 16,
    borderWidth: 1, borderColor: "#FFE9D6", padding: 12, marginBottom: 8,
  },
  searchBar: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#FFF7EE", borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, marginBottom: 8,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14, color: "#0E1B2A" },
  addRow: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 8, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: "#FFF7EE",
  },
  miniAvatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center",
    overflow: "hidden", borderWidth: 1, borderColor: "rgba(15,163,177,0.2)", marginRight: 10,
  },
  memberRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#FFF", borderRadius: 14, borderWidth: 1, borderColor: "#FFE9D6",
    paddingHorizontal: 14, paddingVertical: 14, marginBottom: 8,
  },
  memberAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center",
    overflow: "hidden", borderWidth: 2, borderColor: "rgba(15,163,177,0.2)", marginRight: 12,
  },
  memberName: { fontSize: 16, fontWeight: "600", color: "#0E1B2A" },
  adminBadge: { fontSize: 11, fontWeight: "600", color: "#0FA3B1", marginTop: 2 },
  removeBtn: { padding: 4 },
});
