import { useCallback, useState, memo } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  StyleSheet,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useInfiniteQuery } from "@tanstack/react-query";
import { listOpportunitiesPaged } from "../../src/api/endpoints";
import { router } from "expo-router";
import { useT } from "../../src/i18n";
import { useDebounce } from "../../src/utils/useDebounce";
import { ListSkeleton } from "../../src/components/Skeleton";
import { ErrorState } from "../../src/components/ErrorState";
import { AnimatedPressable } from "../../src/components/AnimatedPressable";

type Category = "all" | "job" | "scholarship" | "internship" | "housing" | "volunteer";

type OppItem = {
  id: string;
  title: string;
  description?: string;
  category?: string;
  location?: string | null;
  is_remote?: boolean;
  url?: string | null;
  deadline?: string | null;
  posted_by?: { id: number; display_name: string; avatar?: string | null };
};

const CATEGORIES: Category[] = ["all", "job", "scholarship", "internship", "housing", "volunteer"];

function categoryLabel(cat: Category, t: (k: any) => string): string {
  const map: Record<Category, string> = {
    all: t("opportunities.all"),
    job: t("opportunities.job"),
    scholarship: t("opportunities.scholarship"),
    internship: t("opportunities.internship"),
    housing: t("opportunities.housing"),
    volunteer: t("opportunities.volunteer"),
  };
  return map[cat] || cat;
}

function categoryColor(cat?: string): string {
  switch (cat) {
    case "job": return "#FF6B3D";
    case "scholarship": return "#0FA3B1";
    case "internship": return "#7C3AED";
    case "housing": return "#059669";
    case "volunteer": return "#D97706";
    default: return "#6B7280";
  }
}

export default function OpportunitiesScreen() {
  const { t } = useT();
  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");
  const dSearch = useDebounce(search, 350);

  const params: Record<string, any> = {};
  if (category !== "all") params.category = category;
  if (dSearch.trim()) params.q = dSearch.trim();

  const {
    data,
    isLoading,
    isError,
    isRefetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["opportunities", category, dSearch],
    queryFn: ({ pageParam }) => listOpportunitiesPaged(params, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (last.hasMore ? pages.length + 1 : undefined),
  });

  const list: OppItem[] = data?.pages.flatMap((p) => p.results as OppItem[]) ?? [];

  const renderItem = useCallback(
    ({ item }: { item: OppItem }) => <OppCard opp={item} />,
    [],
  );

  return (
    <SafeAreaView style={s.safe}>
      <FlatList
        data={list}
        keyExtractor={(o) => o.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        ItemSeparatorComponent={Sep}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={7}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#0FA3B1" />
        }
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator style={{ marginVertical: 16 }} color="#0FA3B1" />
          ) : null
        }
        ListHeaderComponent={
          <>
            <LinearGradient
              colors={["#FFF7EE", "#E6F7F9"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.header}
            >
              <View style={s.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.title}>{t("opportunities.title")}</Text>
                  <Text style={s.subtitle}>{t("opportunities.subtitle")}</Text>
                </View>
                <View style={s.headerIcon}>
                  <Ionicons name="briefcase-outline" size={20} color="#0FA3B1" />
                </View>
              </View>
            </LinearGradient>

            {/* Search */}
            <View style={s.searchRow}>
              <Ionicons name="search" size={17} color="#9CA3AF" />
              <TextInput
                style={s.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder={t("opportunities.title")}
                placeholderTextColor="#9CA3AF"
                returnKeyType="search"
              />
              {search.length > 0 && (
                <Pressable onPress={() => setSearch("")} hitSlop={10}>
                  <Ionicons name="close-circle" size={17} color="#9CA3AF" />
                </Pressable>
              )}
            </View>

            {/* Category chips */}
            <View style={s.chipScroll}>
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[s.chip, category === cat && s.chipActive]}
                >
                  <Text style={[s.chipText, category === cat && s.chipTextActive]}>
                    {categoryLabel(cat, t)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        }
        ListEmptyComponent={
          isLoading ? (
            <ListSkeleton count={4} type="event" />
          ) : isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : (
            <View style={s.emptyWrap}>
              <View style={s.emptyIcon}>
                <Ionicons name="briefcase-outline" size={28} color="#0FA3B1" />
              </View>
              <Text style={s.emptyText}>{t("opportunities.empty")}</Text>
            </View>
          )
        }
      />

      {/* FAB */}
      <Pressable
        onPress={() => router.push("/opportunity/create")}
        style={({ pressed }) => [s.fab, { opacity: pressed ? 0.85 : 1 }]}
      >
        <Ionicons name="add" size={26} color="#FFF" />
      </Pressable>
    </SafeAreaView>
  );
}

function Sep() {
  return <View style={{ height: 10 }} />;
}

const OppCard = memo(function OppCard({ opp }: { opp: OppItem }) {
  const { t } = useT();
  const color = categoryColor(opp.category);
  const catLabel =
    opp.category === "job"
      ? t("opportunities.job")
      : opp.category === "scholarship"
      ? t("opportunities.scholarship")
      : opp.category === "internship"
      ? t("opportunities.internship")
      : opp.category === "housing"
      ? t("opportunities.housing")
      : opp.category === "volunteer"
      ? t("opportunities.volunteer")
      : t("opportunities.other");

  const deadlineStr = opp.deadline
    ? new Date(opp.deadline).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`Opportunity: ${opp.title}`}
      onPress={() => router.push(`/opportunity/${opp.id}`)}
      style={s.card}
    >
      <View style={s.cardTop}>
        <Text style={s.cardTitle} numberOfLines={2}>
          {opp.title}
        </Text>
        <View style={[s.catBadge, { backgroundColor: color + "18" }]}>
          <Text style={[s.catBadgeText, { color }]}>{catLabel}</Text>
        </View>
      </View>

      <View style={s.cardMeta}>
        {opp.location ? (
          <View style={s.metaRow}>
            <Ionicons name="location-outline" size={13} color="#6B7280" />
            <Text style={s.metaText} numberOfLines={1}>
              {opp.location}
            </Text>
          </View>
        ) : null}
        {opp.is_remote ? (
          <View style={s.remoteBadge}>
            <Ionicons name="globe-outline" size={11} color="#0FA3B1" />
            <Text style={s.remoteText}>{t("opportunities.remote")}</Text>
          </View>
        ) : null}
      </View>

      <View style={s.cardBottom}>
        {deadlineStr ? (
          <View style={s.metaRow}>
            <Ionicons name="time-outline" size={13} color="#D97706" />
            <Text style={[s.metaText, { color: "#D97706" }]}>
              {t("opportunities.deadline")}: {deadlineStr}
            </Text>
          </View>
        ) : (
          <View />
        )}
        {opp.posted_by ? (
          <Text style={s.postedBy}>{opp.posted_by.display_name}</Text>
        ) : null}
      </View>
    </AnimatedPressable>
  );
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF7EE" },
  header: {
    paddingHorizontal: 4,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    marginHorizontal: -16,
    paddingLeft: 20,
    paddingRight: 20,
  },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 28, fontWeight: "800", color: "#0E1B2A" },
  subtitle: { color: "#6B7280", marginTop: 2, fontSize: 14 },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderWidth: 1,
    borderColor: "#FFE9D6",
    alignItems: "center",
    justifyContent: "center",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#FFE9D6",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 16,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 15, color: "#0E1B2A" },
  chipScroll: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12, marginBottom: 14 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#FFE9D6",
  },
  chipActive: { backgroundColor: "#0FA3B1", borderColor: "#0FA3B1" },
  chipText: { fontSize: 13, fontWeight: "600", color: "#6B7280" },
  chipTextActive: { color: "#FFF" },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FFE9D6",
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#0E1B2A", flex: 1, marginRight: 10 },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  catBadgeText: { fontSize: 11, fontWeight: "600" },
  cardMeta: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { color: "#6B7280", fontSize: 13 },
  remoteBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(15,163,177,0.08)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  remoteText: { color: "#0FA3B1", fontSize: 11, fontWeight: "600" },
  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#FFE9D6",
  },
  postedBy: { color: "#9CA3AF", fontSize: 12 },
  fab: {
    position: "absolute",
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FF6B3D",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF6B3D",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  emptyWrap: { marginTop: 60, alignItems: "center", paddingHorizontal: 32 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(15,163,177,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyText: { color: "#6B7280", textAlign: "center", fontSize: 15 },
});
