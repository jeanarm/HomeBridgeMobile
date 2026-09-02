import { View, Text, ScrollView, Pressable, ActivityIndicator, StyleSheet, Linking, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getEvent, joinEvent, leaveEvent, deleteEvent, authMe } from "../../src/api/endpoints";
import { useT } from "../../src/i18n";

export default function EventDetailScreen() {
  const { t } = useT();
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const qc = useQueryClient();

  const { data: meData } = useQuery({
    queryKey: ["authMe"],
    queryFn: () => authMe(),
  });

  const { data: event, isLoading } = useQuery({
    queryKey: ["event", eventId],
    queryFn: () => getEvent(eventId!),
    enabled: !!eventId,
  });

  const joinMut = useMutation({
    mutationFn: () => joinEvent(eventId!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["event", eventId] });
      qc.invalidateQueries({ queryKey: ["events"] });
    },
  });
  const leaveMut = useMutation({
    mutationFn: () => leaveEvent(eventId!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["event", eventId] });
      qc.invalidateQueries({ queryKey: ["events"] });
    },
  });

  if (isLoading || !event) {
    return (
      <SafeAreaView style={s.safe}>
        <BackButton />
        <View style={s.center}>
          <ActivityIndicator size="large" color="#0FA3B1" />
        </View>
      </SafeAreaView>
    );
  }

  const isOrganizer =
    meData?.id != null &&
    (event.organizer?.id === meData.id || event.organizer?.user_id === meData.id);

  const onDelete = () => {
    Alert.alert(
      t("event.deleteTitle"),
      t("event.deleteConfirm"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("event.deleteAction"),
          style: "destructive",
          onPress: async () => {
            try {
              await deleteEvent(String(eventId));
              qc.invalidateQueries({ queryKey: ["events"] });
              router.back();
            } catch (e: any) {
              Alert.alert(t("common.error"), e?.response?.data?.detail || t("event.deleteError"));
            }
          },
        },
      ],
    );
  };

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
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <SafeAreaView style={s.safe}>
      <BackButton />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <View style={s.typeBadge}>
          <Text style={s.typeBadgeText}>{typeBadge}</Text>
        </View>

        <Text style={s.title}>{event.title}</Text>

        {dateStr ? (
          <View style={s.infoRow}>
            <Ionicons name="calendar-outline" size={18} color="#0FA3B1" />
            <Text style={s.infoText}>{dateStr}</Text>
          </View>
        ) : null}

        {event.location ? (
          <View style={s.infoRow}>
            <Ionicons name="location-outline" size={18} color="#0FA3B1" />
            <Text style={s.infoText}>{event.location}</Text>
          </View>
        ) : null}

        {event.virtual_link ? (
          <Pressable
            onPress={() => Linking.openURL(event.virtual_link)}
            style={s.infoRow}
          >
            <Ionicons name="videocam-outline" size={18} color="#0FA3B1" />
            <Text style={[s.infoText, { color: "#0FA3B1", textDecorationLine: "underline" }]}>
              {t("events.virtualLink")}
            </Text>
          </Pressable>
        ) : null}

        <View style={s.infoRow}>
          <Ionicons name="people-outline" size={18} color="#0FA3B1" />
          <Text style={s.infoText}>
            {event.attendee_count ?? 0}
            {event.max_attendees ? ` / ${event.max_attendees}` : ""} {t("events.attendees")}
          </Text>
        </View>

        {event.organizer ? (
          <View style={s.infoRow}>
            <Ionicons name="person-outline" size={18} color="#0FA3B1" />
            <Text style={s.infoText}>{event.organizer.display_name}</Text>
          </View>
        ) : null}

        {event.description ? (
          <View style={s.descCard}>
            <Text style={s.descLabel}>{t("events.description")}</Text>
            <Text style={s.descText}>{event.description}</Text>
          </View>
        ) : null}

        {event.is_joined ? (
          <Pressable
            onPress={() => leaveMut.mutate()}
            disabled={busy}
            style={({ pressed }) => [s.leaveBtn, { opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="exit-outline" size={18} color="#DC2626" />
            <Text style={s.leaveBtnText}>{busy ? "..." : t("events.leave")}</Text>
          </Pressable>
        ) : isFull ? (
          <View style={s.fullBtn}>
            <Text style={s.fullBtnText}>{t("events.full")}</Text>
          </View>
        ) : (
          <Pressable
            onPress={() => joinMut.mutate()}
            disabled={busy}
            style={({ pressed }) => [s.joinBtn, { opacity: pressed ? 0.8 : 1 }]}
          >
            <Ionicons name="enter-outline" size={18} color="#FFF" />
            <Text style={s.joinBtnText}>{busy ? "..." : t("events.join")}</Text>
          </Pressable>
        )}

        {isOrganizer && (
          <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
            <Pressable
              onPress={() => router.push(`/event/create?edit=${eventId}`)}
              style={({ pressed }) => ({
                flex: 1, paddingVertical: 12, borderRadius: 12,
                backgroundColor: "#0FA3B1", alignItems: "center",
                opacity: pressed ? 0.8 : 1,
              })}
              accessibilityRole="button"
              accessibilityLabel="Edit event"
            >
              <Text style={{ color: "#FFF", fontWeight: "600" }}>Edit</Text>
            </Pressable>
            <Pressable
              onPress={onDelete}
              style={({ pressed }) => ({
                flex: 1, paddingVertical: 12, borderRadius: 12,
                borderWidth: 1, borderColor: "rgba(220,38,38,0.3)",
                backgroundColor: "rgba(220,38,38,0.05)", alignItems: "center",
                opacity: pressed ? 0.8 : 1,
              })}
              accessibilityRole="button"
              accessibilityLabel="Delete event"
            >
              <Text style={{ color: "#DC2626", fontWeight: "600" }}>Delete</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function BackButton() {
  return (
    <View style={s.backRow}>
      <Pressable onPress={() => router.back()} style={s.backBtn} hitSlop={10}>
        <Ionicons name="arrow-back" size={22} color="#0E1B2A" />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF7EE" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  backRow: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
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
  typeBadge: {
    backgroundColor: "rgba(15,163,177,0.1)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 16,
    marginBottom: 12,
  },
  typeBadgeText: { color: "#0FA3B1", fontSize: 12, fontWeight: "600" },
  title: { fontSize: 26, fontWeight: "800", color: "#0E1B2A", marginBottom: 20 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    gap: 10,
  },
  infoText: { color: "#0E1B2A", fontSize: 15 },
  descCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FFE9D6",
    marginTop: 10,
    marginBottom: 24,
  },
  descLabel: { color: "#6B7280", fontSize: 13, fontWeight: "600", marginBottom: 8 },
  descText: { color: "#0E1B2A", fontSize: 15, lineHeight: 22 },
  joinBtn: {
    backgroundColor: "#FF6B3D",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    marginTop: 8,
  },
  joinBtnText: { color: "#FFF", fontWeight: "700", fontSize: 16 },
  leaveBtn: {
    backgroundColor: "rgba(220,38,38,0.06)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(220,38,38,0.2)",
    gap: 8,
    marginTop: 8,
  },
  leaveBtnText: { color: "#DC2626", fontWeight: "700", fontSize: 16 },
  fullBtn: {
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
  },
  fullBtnText: { color: "#9CA3AF", fontWeight: "700", fontSize: 16 },
});
