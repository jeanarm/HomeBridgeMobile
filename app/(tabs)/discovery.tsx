import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  ActivityIndicator,
  FlatList,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { me, listProfiles, startConversation } from "../../src/api/endpoints";
import { useDebounce } from "../../src/utils/useDebounce";

type MiniProfile = {
  user_id: number;
  display_name: string;
  country_of_origin?: string | null;
  current_city?: string | null;
  profession?: string | null;
  languages?: string[];
  avatar?: string | null;
};

type MyProfile = {
  username?: string;
  display_name?: string;
  country_of_origin?: string | null;
  current_city?: string | null;
  avatar?: string | null;
  user_id?: number;
};

const truncate = (s: string | undefined, max = 26) =>
  s ? (s.length > max ? s.slice(0, max - 1) + "…" : s) : "";

export default function DiscoveryScreen() {
  const [myProfile, setMyProfile] = useState<MyProfile | null>(null);
  const [loadingMe, setLoadingMe] = useState(true);

  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [profession, setProfession] = useState("");
  const [language, setLanguage] = useState("");

  const dQuery = useDebounce(query, 350);

  const [items, setItems] = useState<MiniProfile[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const p = await me();
        const prof = (p as any)?.profile ?? p;
        if (alive) {
          setMyProfile({
            username: prof?.username,
            display_name: prof?.display_name,
            country_of_origin: prof?.country_of_origin,
            current_city: prof?.current_city,
            avatar: prof?.avatar,
            user_id: prof?.user_id,
          });
        }
      } finally {
        if (alive) setLoadingMe(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const scoreProfile = (p: MiniProfile, meP: MyProfile | null) => {
    if (!meP) return 0;
    const sameCountry =
      (p.country_of_origin || "").trim().toLowerCase() ===
      (meP.country_of_origin || "").trim().toLowerCase();
    const sameCity =
      (p.current_city || "").trim().toLowerCase() ===
      (meP.current_city || "").trim().toLowerCase();
    if (sameCountry && sameCity) return 2;
    if (sameCountry) return 1;
    return 0;
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoadingList(true);
      setErrorText(null);
      try {
        const params: Record<string, any> = {};
        if (dQuery.trim()) params.q = dQuery.trim();
        if (country.trim()) params.country = country.trim();
        if (city.trim()) params.city = city.trim();
        if (profession.trim()) params.profession = profession.trim();
        if (language.trim()) params.language = language.trim();

        const data = await listProfiles(params);
        const withoutMe = data.filter((p: any) => p.user_id !== myProfile?.user_id);

        const sorted = [...withoutMe].sort((a, b) => {
          const sa = scoreProfile(a, myProfile);
          const sb = scoreProfile(b, myProfile);
          if (sb !== sa) return sb - sa;
          const ca = (a.country_of_origin || "").toLowerCase();
          const cb = (b.country_of_origin || "").toLowerCase();
          if (ca !== cb) return ca.localeCompare(cb);
          return (a.display_name || "").localeCompare(b.display_name || "");
        });

        if (alive) setItems(sorted as MiniProfile[]);
      } catch (e: any) {
        if (alive) setErrorText(e?.message || "Couldn’t load people right now.");
      } finally {
        if (alive) setLoadingList(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [dQuery, country, city, profession, language, myProfile?.user_id]);

  const Header = useMemo(() => {
    const name = truncate(myProfile?.display_name || myProfile?.username || "Friend", 28);
    const co = myProfile?.country_of_origin || "—";
    const ci = myProfile?.current_city || "—";
    const initials = (myProfile?.display_name || myProfile?.username || "?")
      .split(" ")
      .map((s) => s.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase();

    return (
      <View>
        <LinearGradient
          colors={["#FFF7EE", "#E6F7F9"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="px-5 pt-6 pb-6 rounded-b-[28px]"
        >
          <View className="items-center mb-3">
            <View
              className="h-18 w-18 rounded-full bg-accent/15 items-center justify-center overflow-hidden border border-accent/20"
              style={{ width: 72, height: 72, borderRadius: 36 }}
            >
              {myProfile?.avatar ? (
                <Image source={{ uri: myProfile.avatar }} style={{ width: "100%", height: "100%" }} />
              ) : (
                <Text className="text-accent font-extrabold text-lg">{initials}</Text>
              )}
            </View>
          </View>
          <Text className="text-[28px] leading-8 font-extrabold text-ink-900 text-center" numberOfLines={1}>
            Hi, {name} 👋
          </Text>
          <Text className="text-accent mt-1 text-sm text-center" numberOfLines={1}>
            {co} • {ci}
          </Text>

          {/* Search */}
          <View className="mt-4 flex-row items-center bg-white/95 border border-sand-200 rounded-full px-4 py-2 shadow-sm">
            <Ionicons name="search" size={18} color="#9CA3AF" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search by keyword…"
              placeholderTextColor="#9CA3AF"
              className="ml-2 flex-1 text-ink-900"
              returnKeyType="search"
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery("")} hitSlop={10}>
                <Ionicons name="close-circle" size={18} color="#9CA3AF" />
              </Pressable>
            )}
          </View>

          {/* Filters */}
          <View className="mt-3 flex-row flex-wrap gap-2">
            <TextInput
              value={country}
              onChangeText={setCountry}
              placeholder="Country"
              className="flex-1 min-w-[45%] bg-white border border-sand-200 rounded-full px-3 py-2"
            />
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="City"
              className="flex-1 min-w-[45%] bg-white border border-sand-200 rounded-full px-3 py-2"
            />
            <TextInput
              value={profession}
              onChangeText={setProfession}
              placeholder="Profession"
              className="flex-1 min-w-[45%] bg-white border border-sand-200 rounded-full px-3 py-2"
            />
            <TextInput
              value={language}
              onChangeText={setLanguage}
              placeholder="Language"
              className="flex-1 min-w-[45%] bg-white border border-sand-200 rounded-full px-3 py-2"
            />
          </View>
        </LinearGradient>
        <View className="h-3" />
      </View>
    );
  }, [myProfile, query, country, city, profession, language]);

  return (
    <SafeAreaView className="flex-1 bg-sand-50">
      {loadingList ? (
        <>
          {Header}
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" />
          </View>
        </>
      ) : errorText ? (
        <>
          {Header}
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-center text-ink-500">{errorText}</Text>
          </View>
        </>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => String(i.user_id)}
          ListHeaderComponent={Header}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          ItemSeparatorComponent={() => <View className="h-3" />}
          renderItem={({ item }) => <Card p={item} />}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="none"
          ListEmptyComponent={
            <View className="mt-10 items-center">
              <Text className="text-ink-400">No people found. Try different filters.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

function Card({ p }: { p: MiniProfile }) {
  const [starting, setStarting] = useState(false);

  const initials = (p.display_name || "?")
    .split(" ")
    .map((s) => s.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const onMessage = async () => {
    try {
      setStarting(true);
      const convo = await startConversation(p.user_id);
      router.push(`/chat/${convo.id}`);
    } finally {
      setStarting(false);
    }
  };

  return (
    <View className="bg-white rounded-3xl px-4 py-4 border border-sand-200 shadow-sm">
      <View className="flex-row items-center">
        <View className="h-12 w-12 rounded-full bg-accent/15 items-center justify-center overflow-hidden mr-3 border border-accent/20">
          {p.avatar ? (
            <Image source={{ uri: p.avatar }} style={{ width: "100%", height: "100%" }} />
          ) : (
            <Text className="text-accent font-bold">{initials}</Text>
          )}
        </View>
        <View className="flex-1 pr-3">
          <Text className="text-ink-900 font-semibold text-[16px]" numberOfLines={1}>
            {truncate(p.display_name, 32)}
          </Text>
          <Text className="text-accent text-xs mt-0.5" numberOfLines={1}>
            {(p.country_of_origin || "—") + (p.current_city ? ` • ${p.current_city}` : "")}
          </Text>
          {p.profession ? (
            <Text className="text-ink-500 text-xs mt-0.5" numberOfLines={1}>
              {p.profession}
            </Text>
          ) : null}
          {p.languages?.length ? (
            <Text className="text-accent/80 text-[10px] mt-0.5" numberOfLines={1}>
              {p.languages.join(", ")}
            </Text>
          ) : null}
        </View>
        <Pressable
          onPress={onMessage}
          disabled={starting}
          className={`px-3 py-2 rounded-full ${starting ? "bg-primary/50" : "bg-primary"}`}
        >
          <Text className="text-white text-xs font-semibold">{starting ? "Starting…" : "Message"}</Text>
        </Pressable>
      </View>
    </View>
  );
}