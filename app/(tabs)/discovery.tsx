import { useEffect, useState, useCallback, useMemo } from "react";
import {
  View, Text, Image, TextInput, ActivityIndicator, FlatList, Pressable,
  RefreshControl, Dimensions, StyleSheet, Platform, ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { me, startConversation } from "../../src/api/endpoints";
import { useProfiles } from "../../src/features/profiles";
import { useDebounce } from "../../src/utils/useDebounce";
import { useT } from "../../src/i18n";
import { ListSkeleton } from "../../src/components/Skeleton";
import { ErrorState } from "../../src/components/ErrorState";

const { width: SCREEN_W } = Dimensions.get("window");
const CARD_W = SCREEN_W * 0.82;
const CARD_GAP = 12;

type MiniProfile = {
  user_id: number; display_name: string;
  country_of_origin?: string | null; current_city?: string | null;
  profession?: string | null; languages?: string[]; avatar?: string | null; bio?: string | null;
  last_active_at?: string | null;
};
type MyProfile = {
  username?: string; display_name?: string;
  country_of_origin?: string | null; current_city?: string | null;
  avatar?: string | null; user_id?: number;
};

function getInitials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map((s) => s.charAt(0)).slice(0, 2).join("").toUpperCase();
}

function formatLastActive(iso: string | null | undefined, tFn: (k: any) => string): string | null {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 0 || isNaN(diff)) return null;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return tFn("discovery.activeNow");
  if (mins < 60) return `${tFn("discovery.activeAgo")} ${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${tFn("discovery.activeAgo")} ${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${tFn("discovery.activeAgo")} ${days}d`;
  return null;
}

export default function DiscoveryScreen() {
  const { t } = useT();
  const [myProfile, setMyProfile] = useState<MyProfile | null>(null);
  const [query, setQuery] = useState("");
  const dQuery = useDebounce(query, 350);

  const params = useMemo(() => {
    const p: Record<string, any> = {};
    if (dQuery.trim()) p.q = dQuery.trim();
    return p;
  }, [dQuery]);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useProfiles(params);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const p = await me();
        const prof = (p as any)?.profile ?? p;
        if (alive) setMyProfile({
          username: prof?.username, display_name: prof?.display_name,
          country_of_origin: prof?.country_of_origin, current_city: prof?.current_city,
          avatar: prof?.avatar, user_id: prof?.user_id,
        });
      } finally {}
    })();
    return () => { alive = false; };
  }, []);

  const scoreProfile = useCallback((p: MiniProfile, meP: MyProfile | null) => {
    if (!meP) return 0;
    const sameCountry = (p.country_of_origin || "").trim().toLowerCase() === (meP.country_of_origin || "").trim().toLowerCase();
    const sameCity = (p.current_city || "").trim().toLowerCase() === (meP.current_city || "").trim().toLowerCase();
    if (sameCountry && sameCity) return 2;
    if (sameCountry) return 1;
    return 0;
  }, []);

  const allProfiles = useMemo(() => {
    const flat = data?.pages.flatMap((p) => p.results) ?? [];
    const withoutMe = flat.filter((p: any) => p.user_id !== myProfile?.user_id);
    return [...withoutMe].sort((a, b) => {
      const sa = scoreProfile(a, myProfile); const sb = scoreProfile(b, myProfile);
      if (sb !== sa) return sb - sa;
      return (a.display_name || "").localeCompare(b.display_name || "");
    }) as MiniProfile[];
  }, [data, myProfile?.user_id, scoreProfile]);

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const profileIncomplete = myProfile && (!myProfile.avatar || !myProfile.country_of_origin || !myProfile.current_city);

  // Carousel: people from the same country or city; list: everyone else
  const nearby = allProfiles.filter((p) => scoreProfile(p, myProfile) > 0);
  const rest = allProfiles.filter((p) => scoreProfile(p, myProfile) === 0);

  const errorText = isError ? ((error as any)?.message || "Couldn't load people right now.") : null;

  const ListFooter = useCallback(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={{ paddingVertical: 16, alignItems: "center" }}>
        <ActivityIndicator size="small" color="#0FA3B1" />
      </View>
    );
  }, [isFetchingNextPage]);

  return (
    <View style={st.root}>
      {/* Fixed search header */}
      <View style={st.header}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <Text style={st.greeting} numberOfLines={1}>
            {t("tabs.discover")}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open map view"
            onPress={() => router.push("/map")}
            style={({ pressed }) => ({
              width: 40, height: 40, borderRadius: 20,
              backgroundColor: "rgba(255,255,255,0.9)", borderWidth: 1, borderColor: "#FFE9D6",
              alignItems: "center", justifyContent: "center", opacity: pressed ? 0.7 : 1,
            })}
          >
            <Ionicons name="map-outline" size={20} color="#0FA3B1" />
          </Pressable>
        </View>
        <View style={st.searchBar}>
          <Ionicons name="search" size={17} color="#9CA3AF" />
          <TextInput
            accessibilityLabel="Search people"
            accessibilityHint="Type a name or keyword to filter profiles"
            value={query} onChangeText={setQuery}
            placeholder={t("discovery.searchPlaceholder")} placeholderTextColor="#9CA3AF"
            style={st.searchInput} returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery("")} hitSlop={10}>
              <Ionicons name="close-circle" size={17} color="#9CA3AF" />
            </Pressable>
          )}
        </View>
      </View>

      {isLoading && allProfiles.length === 0 ? (
        <ListSkeleton count={5} type="profile" />
      ) : errorText ? (
        <ErrorState message={errorText} onRetry={() => refetch()} />
      ) : (
        <FlatList
          data={query ? allProfiles : rest}
          keyExtractor={(item) => String(item.user_id)}
          renderItem={({ item }) => <CompactCard p={item} t={t} />}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching && !isFetchingNextPage} onRefresh={onRefresh} tintColor="#0FA3B1" />}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          ListFooterComponent={ListFooter}
          ListHeaderComponent={
            <>
              {/* Onboarding nudge */}
              {profileIncomplete && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Complete your profile"
                  accessibilityHint="Opens the profile editor to fill in missing information"
                  onPress={() => router.push("/profile/edit")}
                  style={st.nudge}
                >
                  <Ionicons name="person-circle-outline" size={22} color="#0FA3B1" />
                  <Text style={st.nudgeText}>{t("discovery.completeProfile")}</Text>
                  <View style={st.nudgeBtn}>
                    <Text style={st.nudgeBtnText}>{t("discovery.completeProfileBtn")}</Text>
                  </View>
                </Pressable>
              )}

              {/* Featured carousel */}
              {nearby.length > 0 && !query && (
                <View>
                  <Text style={st.sectionTitle}>
                    {t("discovery.nearby")}
                  </Text>
                  <FlatList
                    data={nearby}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(p) => String(p.user_id)}
                    contentContainerStyle={{ paddingLeft: 16, paddingRight: 8 }}
                    snapToInterval={CARD_W + CARD_GAP}
                    decelerationRate="fast"
                    renderItem={({ item }) => <FeaturedCard p={item} t={t} />}
                  />
                </View>
              )}

              {/* More people list header */}
              <Text style={[st.sectionTitle, { marginTop: query ? 8 : 20 }]}>
                {query ? t("tabs.discover") : t("discovery.morePeople")}
              </Text>
            </>
          }
          ListEmptyComponent={
            allProfiles.length === 0 ? (
              <View style={{ alignItems: "center", paddingTop: 40, paddingHorizontal: 32 }}>
                <Ionicons name="people-outline" size={40} color="#9CA3AF" />
                <Text style={{ color: "#9CA3AF", marginTop: 12, textAlign: "center" }}>{t("discovery.empty")}</Text>
              </View>
            ) : null
          }
          style={{ flex: 1, paddingHorizontal: 16 }}
        />
      )}
    </View>
  );
}

/* ── Featured carousel card ── */
function FeaturedCard({ p, t: tFn }: { p: MiniProfile; t: (k: any) => string }) {
  const [starting, setStarting] = useState(false);
  const initials = getInitials(p.display_name);
  const lastActive = formatLastActive(p.last_active_at, tFn);

  const onMessage = async () => {
    try { setStarting(true); const convo = await startConversation(p.user_id); router.push(`/chat/${convo.id}`); }
    finally { setStarting(false); }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View profile of ${p.display_name}`}
      accessibilityHint="Opens this person's full profile"
      onPress={() => router.push(`/profile/${p.user_id}`)}
      style={({ pressed }) => [st.featCard, { opacity: pressed ? 0.95 : 1 }]}
    >
      {/* Avatar */}
      <View style={st.featAvatar}>
        {p.avatar ? (
          <Image source={{ uri: p.avatar }} style={{ width: "100%", height: "100%" }} />
        ) : (
          <Text style={st.featAvatarText}>{initials}</Text>
        )}
      </View>

      {/* Active badge */}
      {lastActive && (
        <View style={st.activeBadge}>
          <View style={st.activeDot} />
          <Text style={st.activeText}>{lastActive}</Text>
        </View>
      )}

      {/* Info */}
      <Text style={st.featName} numberOfLines={1}>{p.display_name}</Text>

      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
        <Ionicons name="location-outline" size={12} color="#0FA3B1" />
        <Text style={st.featLocation} numberOfLines={1}>
          {(p.country_of_origin || "\u2014") + (p.current_city ? ` \u00B7 ${p.current_city}` : "")}
        </Text>
      </View>

      {p.profession && (
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
          <Ionicons name="briefcase-outline" size={12} color="#6B7280" />
          <Text style={st.featProf} numberOfLines={1}>{p.profession}</Text>
        </View>
      )}

      {/* Bio preview */}
      {p.bio ? (
        <Text style={st.featBio} numberOfLines={2}>{p.bio}</Text>
      ) : null}

      {/* Languages */}
      {p.languages?.length ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
          {p.languages.slice(0, 4).map((lang, idx) => (
            <View key={`${lang}-${idx}`} style={st.langTag}>
              <Text style={st.langTagText}>{lang}</Text>
            </View>
          ))}
          {p.languages.length > 4 && (
            <Text style={{ color: "#9CA3AF", fontSize: 10, alignSelf: "center" }}>+{p.languages.length - 4}</Text>
          )}
        </View>
      ) : null}

      {/* Message button */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Send message to ${p.display_name}`}
        onPress={onMessage}
        disabled={starting}
        style={({ pressed }) => [st.featMsgBtn, { opacity: starting ? 0.5 : pressed ? 0.85 : 1 }]}
      >
        <Ionicons name="chatbubble-outline" size={14} color="white" />
        <Text style={st.featMsgText}>{tFn("publicProfile.sendMessage")}</Text>
      </Pressable>
    </Pressable>
  );
}

/* ── Compact list card ── */
function CompactCard({ p, t: tFn }: { p: MiniProfile; t: (k: any) => string }) {
  const [starting, setStarting] = useState(false);
  const initials = getInitials(p.display_name);
  const lastActive = formatLastActive(p.last_active_at, tFn);

  const onMessage = async () => {
    try { setStarting(true); const convo = await startConversation(p.user_id); router.push(`/chat/${convo.id}`); }
    finally { setStarting(false); }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View profile of ${p.display_name}`}
      accessibilityHint="Opens this person's full profile"
      onPress={() => router.push(`/profile/${p.user_id}`)}
      style={({ pressed }) => [st.compactCard, { opacity: pressed ? 0.95 : 1 }]}
    >
      <View style={st.compactAvatar}>
        {p.avatar ? (
          <Image source={{ uri: p.avatar }} style={{ width: "100%", height: "100%" }} />
        ) : (
          <Text style={st.compactAvatarText}>{initials}</Text>
        )}
      </View>
      <View style={{ flex: 1, paddingRight: 8 }}>
        <Text style={st.compactName} numberOfLines={1}>{p.display_name}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
          <Ionicons name="location-outline" size={11} color="#0FA3B1" />
          <Text style={st.compactLoc} numberOfLines={1}>
            {(p.country_of_origin || "\u2014") + (p.current_city ? ` \u00B7 ${p.current_city}` : "")}
          </Text>
          {lastActive && (
            <>
              <Text style={{ color: "#D1D5DB", marginHorizontal: 4 }}>{"\u00B7"}</Text>
              <Text style={{ color: "#9CA3AF", fontSize: 10 }}>{lastActive}</Text>
            </>
          )}
        </View>
        {p.profession && (
          <Text style={st.compactProf} numberOfLines={1}>{p.profession}</Text>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Send message to ${p.display_name}`}
        onPress={onMessage}
        disabled={starting}
        style={({ pressed }) => [st.compactMsgBtn, { opacity: starting ? 0.4 : pressed ? 0.85 : 1 }]}
      >
        <Ionicons name="chatbubble-outline" size={15} color="white" />
      </Pressable>
    </Pressable>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFF7EE" },
  header: {
    paddingHorizontal: 20, paddingTop: Platform.OS === "ios" ? 56 : 16, paddingBottom: 12,
    backgroundColor: "#FFF7EE",
  },
  greeting: { fontSize: 24, fontWeight: "800", color: "#0E1B2A" },
  searchBar: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#FFF", borderWidth: 1, borderColor: "#FFE9D6",
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 15, color: "#0E1B2A" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  nudge: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "rgba(15,163,177,0.08)", borderWidth: 1, borderColor: "rgba(15,163,177,0.2)",
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12,
    marginTop: 8, marginBottom: 4,
  },
  nudgeText: { flex: 1, color: "#1F2A37", fontSize: 13, marginLeft: 8 },
  nudgeBtn: { backgroundColor: "#0FA3B1", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  nudgeBtnText: { color: "#FFF", fontSize: 11, fontWeight: "600" },
  sectionTitle: {
    fontSize: 16, fontWeight: "700", color: "#0E1B2A",
    paddingHorizontal: 4, marginBottom: 12, marginTop: 8,
  },

  // Featured carousel card
  featCard: {
    width: CARD_W, marginRight: CARD_GAP,
    backgroundColor: "#FFF", borderRadius: 20, borderWidth: 1, borderColor: "#FFE9D6",
    padding: 16, shadowColor: "#0E1B2A", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  featAvatar: {
    width: 96, height: 96, borderRadius: 48, alignSelf: "center",
    backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center",
    overflow: "hidden", borderWidth: 3, borderColor: "rgba(15,163,177,0.2)",
    marginBottom: 12,
  },
  featAvatarText: { color: "#0FA3B1", fontWeight: "800", fontSize: 28 },
  activeBadge: {
    flexDirection: "row", alignItems: "center", alignSelf: "center",
    backgroundColor: "rgba(22,163,74,0.1)", borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 3, marginBottom: 8,
  },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#16A34A", marginRight: 4 },
  activeText: { color: "#16A34A", fontSize: 10, fontWeight: "600" },
  featName: { fontSize: 17, fontWeight: "700", color: "#0E1B2A", textAlign: "center" },
  featLocation: { color: "#0FA3B1", fontSize: 12, marginLeft: 3, flex: 1 },
  featProf: { color: "#6B7280", fontSize: 12, marginLeft: 3 },
  featBio: { color: "#4B5563", fontSize: 13, lineHeight: 18, marginTop: 8 },
  langTag: {
    backgroundColor: "rgba(15,163,177,0.08)", borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  langTagText: { color: "#0FA3B1", fontSize: 10, fontWeight: "500" },
  featMsgBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    backgroundColor: "#FF6B3D", borderRadius: 12,
    paddingVertical: 10, marginTop: 14,
  },
  featMsgText: { color: "#FFF", fontWeight: "600", fontSize: 13, marginLeft: 6 },

  // Compact list card
  compactCard: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#FFF", borderRadius: 14, borderWidth: 1, borderColor: "#FFE9D6",
    paddingHorizontal: 12, paddingVertical: 12, marginBottom: 8,
  },
  compactAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center",
    overflow: "hidden", borderWidth: 2, borderColor: "rgba(15,163,177,0.15)", marginRight: 12,
  },
  compactAvatarText: { color: "#0FA3B1", fontWeight: "700", fontSize: 14 },
  compactName: { fontSize: 15, fontWeight: "600", color: "#0E1B2A" },
  compactLoc: { color: "#0FA3B1", fontSize: 11, marginLeft: 3, flex: 1 },
  compactProf: { color: "#6B7280", fontSize: 11, marginTop: 1 },
  compactMsgBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: "#FF6B3D", alignItems: "center", justifyContent: "center",
  },
});
