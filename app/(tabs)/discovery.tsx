import { useEffect, useState, useCallback, memo } from "react";
import {
  View, Text, Image, TextInput, ActivityIndicator, FlatList, Pressable, RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { me, listProfiles, startConversation } from "../../src/api/endpoints";
import { useDebounce } from "../../src/utils/useDebounce";
import { useT } from "../../src/i18n";

type MiniProfile = {
  user_id: number; display_name: string;
  country_of_origin?: string | null; current_city?: string | null;
  profession?: string | null; languages?: string[]; avatar?: string | null;
  last_active_at?: string | null;
};
type MyProfile = {
  username?: string; display_name?: string;
  country_of_origin?: string | null; current_city?: string | null;
  avatar?: string | null; user_id?: number;
};

const truncate = (s: string | undefined, max = 26) =>
  s ? (s.length > max ? s.slice(0, max - 1) + "\u2026" : s) : "";

function formatLastActive(iso: string | null | undefined, t: (k: any) => string): string | null {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 0 || isNaN(diff)) return null;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return t("discovery.activeNow");
  if (mins < 60) return `${t("discovery.activeAgo")} ${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${t("discovery.activeAgo")} ${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${t("discovery.activeAgo")} ${days}d`;
  return null;
}

function getInitials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map((s) => s.charAt(0)).slice(0, 2).join("").toUpperCase();
}

export default function DiscoveryScreen() {
  const { t } = useT();
  const [myProfile, setMyProfile] = useState<MyProfile | null>(null);
  const [query, setQuery] = useState("");
  const dQuery = useDebounce(query, 350);
  const [items, setItems] = useState<MiniProfile[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [fetchKey, setFetchKey] = useState(0);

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

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoadingList(true); setErrorText(null);
      try {
        const params: Record<string, any> = {};
        if (dQuery.trim()) params.q = dQuery.trim();
        const data = await listProfiles(params);
        const withoutMe = data.filter((p: any) => p.user_id !== myProfile?.user_id);
        const sorted = [...withoutMe].sort((a, b) => {
          const sa = scoreProfile(a, myProfile); const sb = scoreProfile(b, myProfile);
          if (sb !== sa) return sb - sa;
          const ca = (a.country_of_origin || "").toLowerCase(); const cb = (b.country_of_origin || "").toLowerCase();
          if (ca !== cb) return ca.localeCompare(cb);
          return (a.display_name || "").localeCompare(b.display_name || "");
        });
        if (alive) setItems(sorted as MiniProfile[]);
      } catch (e: any) {
        if (alive) setErrorText(e?.message || "Couldn't load people right now.");
      } finally { if (alive) { setLoadingList(false); setRefreshing(false); } }
    })();
    return () => { alive = false; };
  }, [dQuery, myProfile?.user_id, scoreProfile, fetchKey]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setFetchKey((k) => k + 1);
  }, []);

  const profileIncomplete = myProfile && (!myProfile.avatar || !myProfile.country_of_origin || !myProfile.current_city);

  const renderCard = useCallback(({ item }: { item: MiniProfile }) => <Card p={item} t={t} />, [t]);
  const name = truncate(myProfile?.display_name || myProfile?.username || "Friend", 28);
  const co = myProfile?.country_of_origin || "\u2014";
  const ci = myProfile?.current_city || "\u2014";
  const initials = getInitials(myProfile?.display_name || myProfile?.username);

  return (
    <SafeAreaView className="flex-1 bg-sand-50">
      <LinearGradient
        colors={["#FFF7EE", "#E6F7F9"]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        className="px-5 pt-3 pb-4"
      >
        <View className="flex-row items-center mb-3">
          <View className="rounded-full bg-accent/15 items-center justify-center overflow-hidden border-2 border-accent/25" style={{ width: 48, height: 48, borderRadius: 24 }}>
            {myProfile?.avatar ? (
              <Image source={{ uri: myProfile.avatar }} style={{ width: "100%", height: "100%" }} />
            ) : (
              <Text className="text-accent font-extrabold text-base">{initials}</Text>
            )}
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-lg font-extrabold text-ink-900" numberOfLines={1}>Hi, {name}</Text>
            <View className="flex-row items-center mt-0.5">
              <Ionicons name="location-outline" size={12} color="#0FA3B1" />
              <Text className="text-accent text-xs ml-0.5" numberOfLines={1}>{co} {"\u00B7"} {ci}</Text>
            </View>
          </View>
        </View>
        <View className="flex-row items-center bg-white border border-sand-200 rounded-2xl px-4 py-2.5 shadow-sm">
          <Ionicons name="search" size={17} color="#9CA3AF" />
          <TextInput
            value={query} onChangeText={setQuery}
            placeholder={t("discovery.searchPlaceholder")} placeholderTextColor="#9CA3AF"
            className="ml-2 flex-1 text-ink-900 text-[15px]" returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={10}>
              <Ionicons name="close-circle" size={17} color="#9CA3AF" />
            </Pressable>
          )}
        </View>
      </LinearGradient>

      {loadingList && items.length === 0 ? (
        <View className="flex-1 items-center justify-center"><ActivityIndicator size="large" color="#0FA3B1" /></View>
      ) : errorText ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="cloud-offline-outline" size={40} color="#9CA3AF" />
          <Text className="text-center text-ink-500 mt-3">{errorText}</Text>
        </View>
      ) : (
        <FlatList
          data={items} keyExtractor={keyExtractor}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24 }}
          ItemSeparatorComponent={Separator} renderItem={renderCard}
          keyboardShouldPersistTaps="always" keyboardDismissMode="on-drag"
          removeClippedSubviews maxToRenderPerBatch={10} windowSize={7} initialNumToRender={8}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0FA3B1" />}
          ListHeaderComponent={
            profileIncomplete ? (
              <Pressable
                onPress={() => router.push("/profile/edit")}
                className="bg-accent/10 border border-accent/20 rounded-2xl px-4 py-3 mb-3 flex-row items-center"
              >
                <Ionicons name="person-circle-outline" size={22} color="#0FA3B1" />
                <Text className="text-ink-700 text-sm flex-1 ml-2">{t("discovery.completeProfile")}</Text>
                <View className="bg-accent rounded-xl px-3 py-1.5">
                  <Text className="text-white text-xs font-semibold">{t("discovery.completeProfileBtn")}</Text>
                </View>
              </Pressable>
            ) : null
          }
          ListEmptyComponent={
            <View className="mt-10 items-center px-8">
              <Ionicons name="people-outline" size={40} color="#9CA3AF" />
              <Text className="text-ink-400 mt-3 text-center">{t("discovery.empty")}</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

function keyExtractor(i: MiniProfile) { return String(i.user_id); }
function Separator() { return <View style={{ height: 10 }} />; }

const Card = memo(function Card({ p, t }: { p: MiniProfile; t: (k: any) => string }) {
  const [starting, setStarting] = useState(false);
  const initials = getInitials(p.display_name);
  const lastActive = formatLastActive(p.last_active_at, t);
  const onMessage = async () => {
    try { setStarting(true); const convo = await startConversation(p.user_id); router.push(`/chat/${convo.id}`); }
    finally { setStarting(false); }
  };
  return (
    <Pressable onPress={() => router.push(`/profile/${p.user_id}`)}
      className="bg-white rounded-2xl px-4 py-3.5 border border-sand-200 shadow-sm"
      style={({ pressed }) => ({ opacity: pressed ? 0.95 : 1 })}>
      <View className="flex-row items-center">
        <View className="rounded-full bg-accent/10 items-center justify-center overflow-hidden mr-3 border-2 border-accent/15" style={{ width: 50, height: 50, borderRadius: 25 }}>
          {p.avatar ? <Image source={{ uri: p.avatar }} style={{ width: "100%", height: "100%" }} />
            : <Text className="text-accent font-bold text-base">{initials}</Text>}
        </View>
        <View className="flex-1 pr-2">
          <Text className="text-ink-900 font-semibold text-[15px]" numberOfLines={1}>{truncate(p.display_name, 32)}</Text>
          <View className="flex-row items-center mt-0.5">
            <Ionicons name="location-outline" size={11} color="#0FA3B1" />
            <Text className="text-accent text-xs ml-0.5" numberOfLines={1}>
              {(p.country_of_origin || "\u2014") + (p.current_city ? ` \u00B7 ${p.current_city}` : "")}
            </Text>
            {lastActive && (
              <>
                <Text className="text-ink-300 mx-1">{"\u00B7"}</Text>
                <Text className="text-ink-400 text-[10px]">{lastActive}</Text>
              </>
            )}
          </View>
          {p.profession ? (
            <View className="flex-row items-center mt-0.5">
              <Ionicons name="briefcase-outline" size={11} color="#6B7280" />
              <Text className="text-ink-500 text-xs ml-0.5" numberOfLines={1}>{p.profession}</Text>
            </View>
          ) : null}
          {p.languages?.length ? (
            <View className="flex-row flex-wrap mt-1.5 gap-1">
              {p.languages.slice(0, 3).map((lang, idx) => (
                <View key={`${lang}-${idx}`} className="bg-accent/8 rounded-md px-1.5 py-0.5">
                  <Text className="text-accent text-[10px] font-medium">{lang}</Text>
                </View>
              ))}
              {p.languages.length > 3 && <Text className="text-ink-300 text-[10px] self-center">+{p.languages.length - 3}</Text>}
            </View>
          ) : null}
        </View>
        <Pressable onPress={onMessage} disabled={starting}
          className={`px-3.5 py-2.5 rounded-xl ${starting ? "bg-primary/40" : "bg-primary"}`}
          style={({ pressed }) => ({ opacity: pressed && !starting ? 0.85 : 1, transform: [{ scale: pressed && !starting ? 0.95 : 1 }] })}>
          <Ionicons name="chatbubble-outline" size={16} color="white" />
        </Pressable>
      </View>
    </Pressable>
  );
});
