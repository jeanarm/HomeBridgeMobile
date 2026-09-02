import { useCallback, useState, memo } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listEventsPaged, joinEvent, leaveEvent } from "../../src/api/endpoints";
import { router } from "expo-router";
import { useT } from "../../src/i18n";
import { hapticLight, hapticSuccess, hapticWarning } from "../../src/utils/haptics";
import { ListSkeleton } from "../../src/components/Skeleton";
import { ErrorState } from "../../src/components/ErrorState";
import { AnimatedPressable } from "../../src/components/AnimatedPressable";

type EventItem = {
  id: string;
  title: string;
  description?: string;
  event_type?: "in_person" | "virtual" | "hybrid";
  location?: string | null;
  virtual_link?: string | null;
  date?: string;
  max_attendees?: number | null;
  attendee_count?: number;
  is_joined?: boolean;
  organizer?: { id: number; display_name: string; avatar?: string | null };
};

type Filter = "upcoming" | "virtual" | "in_person";

export default function EventsScreen() {
  const { t } = useT();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("upcoming");

  const params =
    filter === "upcoming"
      ? { upcoming: true }
      : filter === "virtual"
      ? { event_type: "virtual" }
      : { event_type: "in_person" };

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
    queryKey: ["events", filter],
    queryFn: ({ pageParam }) => listEventsPaged(params, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (last.hasMore ? pages.length + 1 : undefined),
  });

  const list: EventItem[] = data?.pages.flatMap((p) => p.results as EventItem[]) ?? [];

  const filters: { key: Filter; label: string }[] = [
    { key: "upcoming", label: t("events.upcoming") },
    { key: "virtual", label: t("events.virtual") },
    { key: "in_person", label: t("events.inPerson") },
  ];

  const renderItem = useCallback(
    ({ item }: { item: EventItem }) => (
      <EventCard event={item} onToggle={() => qc.invalidateQueries({ queryKey: ["events"] })} />
    ),
    [qc],
  );

  return (
    <SafeAreaView style={s.safe}>
      <FlatList
        data={list}
        keyExtractor={(e) => e.id}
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
                  <Text style={s.title}>{t("events.title")}</Text>
                  <Text style={s.subtitle}>{t("events.subtitle")}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Create new event"
                  onPress={() => router.push("/event/create")}
                  style={({ pressed }) => [s.createBtn, { opacity: pressed ? 0.8 : 1 }]}
                >
                  <Ionicons name="add" size={22} color="#FFF" />
                </Pressable>
              </View>
            </LinearGradient>

            <View style={s.filterRow}>
              {filters.map((f) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by ${f.label}`}
                  accessibilityState={{ selected: filter === f.key }}
                  key={f.key}
                  onPress={() => setFilter(f.key)}
                  style={[s.chip, filter === f.key && s.chipActive]}
                >
                  <Text style={[s.chipText, filter === f.key && s.chipTextActive]}>
                    {f.label}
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
                <Ionicons name="calendar-outline" size={28} color="#0FA3B1" />
              </View>
              <Text style={s.emptyText}>{t("events.empty")}</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

function Sep() {
  return <View style={{ height: 10 }} />;
}

const EventCard = memo(function EventCard({
  event,
  onToggle,
}: {
  event: EventItem;
  onToggle: () => void;
}) {
  const { t } = useT();
  const joinMut = useMutation({
    mutationFn: () => joinEvent(event.id),
    onSuccess: () => { hapticSuccess(); onToggle(); },
  });
  const leaveMut = useMutation({
    mutationFn: () => leaveEvent(event.id),
    onSuccess: () => { hapticLight(); onToggle(); },
  });

  const isFull =
    event.max_attendees != null && (event.attendee_count ?? 0) >= event.max_attendees;
  const busy = joinMut.isPending || leaveMut.isPending;

  const typeBadge =
    event.event_type === "virtual"
      ? t("events.virtual")
      : event.event_type === "hybrid"
      ? t("events.hybrid")
      : t("events.inPerson");

  const dateStr = event.date
    ? new Date(event.date).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`Event: ${event.title}`}
      accessibilityHint="Opens event details"
      onPress={() => router.push(`/event/${event.id}`)}
      style={s.card}
    >
      <View style={s.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle} numberOfLines={2}>
            {event.title}
          </Text>
          {dateStr ? (
            <View style={s.cardRow}>
              <Ionicons name="time-outline" size={13} color="#6B7280" />
              <Text style={s.cardMeta}>{dateStr}</Text>
            </View>
          ) : null}
          {event.location ? (
            <View style={s.cardRow}>
              <Ionicons name="location-outline" size={13} color="#0FA3B1" />
              <Text style={s.cardMeta} numberOfLines={1}>
                {event.location}
              </Text>
            </View>
          ) : null}
        </View>
        <View style={s.typeBadge}>
          <Text style={s.typeBadgeText}>{typeBadge}</Text>
        </View>
      </View>

      <View style={s.cardBottom}>
        <Text style={s.attendees}>
          {event.attendee_count ?? 0}
          {event.max_attendees ? `/${event.max_attendees}` : ""} {t("events.attendees")}
        </Text>

        {event.is_joined ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Leave event ${event.title}`}
            onPress={() => leaveMut.mutate()}
            disabled={busy}
            style={({ pressed }) => [s.leaveBtn, { opacity: pressed ? 0.8 : 1 }]}
          >
            <Text style={s.leaveBtnText}>{busy ? "..." : t("events.leave")}</Text>
          </Pressable>
        ) : isFull ? (
          <View style={s.fullBadge}>
            <Text style={s.fullBadgeText}>{t("events.full")}</Text>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Join event ${event.title}`}
            onPress={() => joinMut.mutate()}
            disabled={busy}
            style={({ pressed }) => [s.joinBtn, { opacity: pressed ? 0.8 : 1 }]}
          >
            <Text style={s.joinBtnText}>{busy ? "..." : t("events.join")}</Text>
          </Pressable>
        )}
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
  createBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FF6B3D",
    alignItems: "center",
    justifyContent: "center",
  },
  filterRow: { flexDirection: "row", gap: 8, marginTop: 16, marginBottom: 14 },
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
  cardTop: { flexDirection: "row", justifyContent: "space-between" },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#0E1B2A", marginBottom: 6 },
  cardRow: { flexDirection: "row", alignItems: "center", marginTop: 3 },
  cardMeta: { color: "#6B7280", fontSize: 13, marginLeft: 4 },
  typeBadge: {
    backgroundColor: "rgba(15,163,177,0.1)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  typeBadgeText: { color: "#0FA3B1", fontSize: 11, fontWeight: "600" },
  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#FFE9D6",
  },
  attendees: { color: "#6B7280", fontSize: 13 },
  joinBtn: {
    backgroundColor: "#FF6B3D",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 12,
  },
  joinBtnText: { color: "#FFF", fontWeight: "600", fontSize: 13 },
  leaveBtn: {
    backgroundColor: "rgba(220,38,38,0.08)",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(220,38,38,0.2)",
  },
  leaveBtnText: { color: "#DC2626", fontWeight: "600", fontSize: 13 },
  fullBadge: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 12,
  },
  fullBadgeText: { color: "#9CA3AF", fontWeight: "600", fontSize: 13 },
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
