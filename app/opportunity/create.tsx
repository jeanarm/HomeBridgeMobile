import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  Switch,
  StyleSheet,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import DateTimePicker from "@react-native-community/datetimepicker";
import { createOpportunity } from "../../src/api/endpoints";
import { useT } from "../../src/i18n";
import { hapticLight, hapticSuccess, hapticWarning } from "../../src/utils/haptics";

const CATEGORIES = ["job", "scholarship", "internship", "housing", "volunteer", "other"] as const;

export default function CreateOpportunityScreen() {
  const { t } = useT();
  const qc = useQueryClient();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("job");
  const [location, setLocation] = useState("");
  const [isRemote, setIsRemote] = useState(false);
  const [url, setUrl] = useState("");
  const [deadlineDate, setDeadlineDate] = useState<Date | null>(null);
  const [showDeadlinePicker, setShowDeadlinePicker] = useState(false);

  const mutation = useMutation({
    mutationFn: (body: any) => createOpportunity(body),
    onSuccess: () => {
      hapticSuccess();
      qc.invalidateQueries({ queryKey: ["opportunities"] });
      router.back();
    },
    onError: (err: any) => {
      Alert.alert("Error", err?.message || "Could not post opportunity");
    },
  });

  const onSubmit = () => {
    if (!title.trim()) {
      Alert.alert(t("opportunities.title"), "Required");
      return;
    }
    if (!description.trim()) {
      Alert.alert(t("events.description"), "Required");
      return;
    }
    const body: any = {
      title: title.trim(),
      description: description.trim(),
      category,
      is_remote: isRemote,
    };
    if (location.trim()) body.location = location.trim();
    if (url.trim()) body.url = url.trim();
    if (deadlineDate) {
      const y = deadlineDate.getFullYear();
      const m = String(deadlineDate.getMonth() + 1).padStart(2, "0");
      const d = String(deadlineDate.getDate()).padStart(2, "0");
      body.deadline = `${y}-${m}-${d}`;
    }
    mutation.mutate(body);
  };

  const catLabel = (c: string) => {
    const map: Record<string, string> = {
      job: t("opportunities.job"),
      scholarship: t("opportunities.scholarship"),
      internship: t("opportunities.internship"),
      housing: t("opportunities.housing"),
      volunteer: t("opportunities.volunteer"),
      other: t("opportunities.other"),
    };
    return map[c] || c;
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.topBar}>
        <Pressable onPress={() => router.back()} style={({ pressed }) => [s.backBtn, { opacity: pressed ? 0.7 : 1 }]} hitSlop={10}>
          <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
        </Pressable>
        <Text style={s.topTitle}>{t("opportunities.post")}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        {/* Title */}
        <Text style={s.label}>{t("events.eventTitle")}</Text>
        <TextInput
          style={s.input}
          value={title}
          onChangeText={setTitle}
          placeholder={t("opportunities.title")}
          placeholderTextColor="#9CA3AF"
        />

        {/* Description */}
        <Text style={s.label}>{t("events.description")}</Text>
        <TextInput
          style={[s.input, { height: 100, textAlignVertical: "top" }]}
          value={description}
          onChangeText={setDescription}
          placeholder={t("events.description")}
          placeholderTextColor="#9CA3AF"
          multiline
        />

        {/* Category */}
        <Text style={s.label}>{t("opportunities.title")}</Text>
        <View style={s.catRow}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[s.catChip, category === c && s.catChipActive]}
            >
              <Text style={[s.catChipText, category === c && s.catChipTextActive]}>
                {catLabel(c)}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Location */}
        <Text style={s.label}>{t("events.location")}</Text>
        <TextInput
          style={s.input}
          value={location}
          onChangeText={setLocation}
          placeholder={t("events.location")}
          placeholderTextColor="#9CA3AF"
        />

        {/* Remote toggle */}
        <View style={s.toggleRow}>
          <Text style={s.toggleLabel}>{t("opportunities.remote")}</Text>
          <Switch
            value={isRemote}
            onValueChange={setIsRemote}
            trackColor={{ false: "#FFE9D6", true: "#0FA3B1" }}
            thumbColor="#FFF"
          />
        </View>

        {/* URL */}
        <Text style={s.label}>URL</Text>
        <TextInput
          style={s.input}
          value={url}
          onChangeText={setUrl}
          placeholder="https://..."
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
          keyboardType="url"
        />

        {/* Deadline */}
        <Text style={s.label}>{t("opportunities.deadline")}</Text>
        <Pressable
          onPress={() => setShowDeadlinePicker(true)}
          style={({ pressed }) => [s.dateBtn, { opacity: pressed ? 0.8 : 1 }]}
        >
          <Ionicons name="calendar-outline" size={18} color="#0FA3B1" />
          <Text style={s.dateBtnText}>
            {deadlineDate
              ? deadlineDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
              : (t("opportunities.deadline") + " (" + t("opportunities.other") + ")")}
          </Text>
          <Ionicons name="chevron-down" size={16} color="#9CA3AF" />
        </Pressable>
        {showDeadlinePicker && (
          <DateTimePicker
            value={deadlineDate || new Date(Date.now() + 30 * 86400000)}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            minimumDate={new Date()}
            onChange={(_, selected) => {
              setShowDeadlinePicker(false);
              if (selected) setDeadlineDate(selected);
            }}
          />
        )}

        {/* Submit */}
        <Pressable
          onPress={onSubmit}
          disabled={mutation.isPending}
          style={({ pressed }) => [
            s.submitBtn,
            { opacity: pressed || mutation.isPending ? 0.7 : 1 },
          ]}
        >
          <Text style={s.submitBtnText}>
            {mutation.isPending ? t("opportunities.posting") : t("opportunities.post")}
          </Text>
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
  label: { fontSize: 14, fontWeight: "600", color: "#1F2A37", marginBottom: 6, marginTop: 16 },
  input: {
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#FFE9D6",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 14 : 10,
    fontSize: 15,
    color: "#0E1B2A",
  },
  catRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#FFE9D6",
  },
  catChipActive: { backgroundColor: "#0FA3B1", borderColor: "#0FA3B1" },
  catChipText: { fontSize: 13, fontWeight: "600", color: "#6B7280" },
  catChipTextActive: { color: "#FFF" },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
    marginBottom: 4,
  },
  toggleLabel: { fontSize: 14, fontWeight: "600", color: "#1F2A37" },
  dateBtn: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#FFF", borderWidth: 1, borderColor: "#FFE9D6", borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  dateBtnText: { flex: 1, fontSize: 15, color: "#0E1B2A", marginLeft: 10 },
  submitBtn: {
    backgroundColor: "#FF6B3D",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 28,
  },
  submitBtnText: { color: "#FFF", fontWeight: "700", fontSize: 16 },
});
