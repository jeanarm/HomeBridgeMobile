import { useState } from "react";
import {
  View, Text, TextInput, ScrollView, Pressable, Alert, StyleSheet, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import DateTimePicker from "@react-native-community/datetimepicker";
import { createEvent } from "../../src/api/endpoints";
import { useT } from "../../src/i18n";
import { hapticLight, hapticSuccess, hapticWarning } from "../../src/utils/haptics";

const EVENT_TYPES = ["in_person", "virtual", "hybrid"] as const;

export default function CreateEventScreen() {
  const { t } = useT();
  const qc = useQueryClient();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventType, setEventType] = useState<(typeof EVENT_TYPES)[number]>("in_person");
  const [location, setLocation] = useState("");
  const [virtualLink, setVirtualLink] = useState("");
  const [date, setDate] = useState(new Date(Date.now() + 86400000)); // tomorrow
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [maxAttendees, setMaxAttendees] = useState("");

  const mutation = useMutation({
    mutationFn: (body: any) => createEvent(body),
    onSuccess: () => {
      hapticSuccess();
      qc.invalidateQueries({ queryKey: ["events"] });
      router.back();
    },
    onError: (err: any) => {
      Alert.alert("Error", err?.response?.data?.detail || err?.message || "Could not create event");
    },
  });

  const onDateChange = (_: any, selected?: Date) => {
    setShowDatePicker(false);
    if (selected) {
      const updated = new Date(date);
      updated.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
      setDate(updated);
      // On Android, show time picker next
      if (Platform.OS === "android") setTimeout(() => setShowTimePicker(true), 300);
    }
  };

  const onTimeChange = (_: any, selected?: Date) => {
    setShowTimePicker(false);
    if (selected) {
      const updated = new Date(date);
      updated.setHours(selected.getHours(), selected.getMinutes());
      setDate(updated);
    }
  };

  const formatDate = (d: Date) => {
    const day = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
    const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    return `${day} at ${time}`;
  };

  const onSubmit = () => {
    if (!title.trim()) { Alert.alert(t("events.eventTitle"), "Required"); return; }
    const body: any = {
      title: title.trim(),
      description: description.trim() || " ",
      event_type: eventType,
      date: date.toISOString(),
    };
    if (location.trim()) body.location = location.trim();
    if (virtualLink.trim()) body.virtual_link = virtualLink.trim();
    if (maxAttendees.trim()) body.max_attendees = parseInt(maxAttendees, 10) || undefined;
    mutation.mutate(body);
  };

  const typeLabel = (tp: string) =>
    tp === "virtual" ? t("events.virtual") : tp === "hybrid" ? t("events.hybrid") : t("events.inPerson");

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.topBar}>
        <Pressable onPress={() => router.back()} style={({ pressed }) => [s.backBtn, { opacity: pressed ? 0.7 : 1 }]} hitSlop={10}>
          <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
        </Pressable>
        <Text style={s.topTitle}>{t("events.create")}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Text style={s.label}>{t("events.eventTitle")}</Text>
        <TextInput style={s.input} value={title} onChangeText={setTitle} placeholder={t("events.eventTitle")} placeholderTextColor="#9CA3AF" />

        <Text style={s.label}>{t("events.description")}</Text>
        <TextInput style={[s.input, { height: 100, textAlignVertical: "top" }]} value={description} onChangeText={setDescription} placeholder={t("events.description")} placeholderTextColor="#9CA3AF" multiline />

        <Text style={s.label}>{t("events.inPerson")}/{t("events.virtual")}/{t("events.hybrid")}</Text>
        <View style={s.typeRow}>
          {EVENT_TYPES.map((tp) => (
            <Pressable key={tp} onPress={() => setEventType(tp)} style={[s.typeChip, eventType === tp && s.typeChipActive]}>
              <Text style={[s.typeChipText, eventType === tp && s.typeChipTextActive]}>{typeLabel(tp)}</Text>
            </Pressable>
          ))}
        </View>

        {eventType !== "virtual" && (
          <>
            <Text style={s.label}>{t("events.location")}</Text>
            <TextInput style={s.input} value={location} onChangeText={setLocation} placeholder={t("events.location")} placeholderTextColor="#9CA3AF" />
          </>
        )}

        {eventType !== "in_person" && (
          <>
            <Text style={s.label}>{t("events.virtualLink")}</Text>
            <TextInput style={s.input} value={virtualLink} onChangeText={setVirtualLink} placeholder="https://..." placeholderTextColor="#9CA3AF" autoCapitalize="none" keyboardType="url" />
          </>
        )}

        {/* Date picker */}
        <Text style={s.label}>{t("events.date")}</Text>
        <Pressable
          onPress={() => setShowDatePicker(true)}
          style={({ pressed }) => [s.dateBtn, { opacity: pressed ? 0.8 : 1 }]}
        >
          <Ionicons name="calendar-outline" size={18} color="#0FA3B1" />
          <Text style={s.dateBtnText}>{formatDate(date)}</Text>
          <Ionicons name="chevron-down" size={16} color="#9CA3AF" />
        </Pressable>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            minimumDate={new Date()}
            onChange={onDateChange}
          />
        )}

        {/* Time picker - iOS shows inline, Android shows after date */}
        {Platform.OS === "ios" ? (
          <View style={{ marginTop: 8 }}>
            <DateTimePicker
              value={date}
              mode="time"
              display="spinner"
              onChange={onTimeChange}
              style={{ height: 120 }}
            />
          </View>
        ) : showTimePicker ? (
          <DateTimePicker
            value={date}
            mode="time"
            display="default"
            onChange={onTimeChange}
          />
        ) : null}

        <Text style={s.label}>{t("events.maxAttendees")}</Text>
        <TextInput style={s.input} value={maxAttendees} onChangeText={setMaxAttendees} placeholder="50" placeholderTextColor="#9CA3AF" keyboardType="number-pad" />

        <Pressable onPress={onSubmit} disabled={mutation.isPending} style={({ pressed }) => [s.submitBtn, { opacity: pressed || mutation.isPending ? 0.7 : 1 }]}>
          <Text style={s.submitBtnText}>{mutation.isPending ? t("events.creating") : t("events.create")}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF7EE" },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 10 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#FFF", borderWidth: 1, borderColor: "#FFE9D6", alignItems: "center", justifyContent: "center" },
  topTitle: { fontSize: 18, fontWeight: "700", color: "#0E1B2A" },
  label: { fontSize: 14, fontWeight: "600", color: "#1F2A37", marginBottom: 6, marginTop: 16 },
  input: { backgroundColor: "#FFF", borderWidth: 1, borderColor: "#FFE9D6", borderRadius: 14, paddingHorizontal: 16, paddingVertical: Platform.OS === "ios" ? 14 : 10, fontSize: 15, color: "#0E1B2A" },
  typeRow: { flexDirection: "row", gap: 8, marginTop: 4 },
  typeChip: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: "#FFF", borderWidth: 1, borderColor: "#FFE9D6", alignItems: "center" },
  typeChipActive: { backgroundColor: "#0FA3B1", borderColor: "#0FA3B1" },
  typeChipText: { fontSize: 13, fontWeight: "600", color: "#6B7280" },
  typeChipTextActive: { color: "#FFF" },
  dateBtn: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#FFF", borderWidth: 1, borderColor: "#FFE9D6", borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  dateBtnText: { flex: 1, fontSize: 15, color: "#0E1B2A", marginLeft: 10 },
  submitBtn: { backgroundColor: "#FF6B3D", borderRadius: 16, paddingVertical: 16, alignItems: "center", marginTop: 28 },
  submitBtnText: { color: "#FFF", fontWeight: "700", fontSize: 16 },
});
