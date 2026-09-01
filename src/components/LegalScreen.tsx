import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useT } from "../i18n";
import { legalDocuments, type LegalDocKey } from "../legal/documents";
import { colors } from "../theme/colors";

interface Props {
  doc: LegalDocKey;
}

export default function LegalScreen({ doc }: Props) {
  const { t, lang } = useT();
  const document = legalDocuments[doc][lang];

  return (
    <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
      <View style={s.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={({ pressed }) => [s.backBtn, { opacity: pressed ? 0.7 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
        >
          <Ionicons name="chevron-back" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={s.content}>
        <Text style={s.title} accessibilityRole="header">
          {document.title}
        </Text>
        <Text style={s.updated}>
          {t("legal.lastUpdated")} {document.lastUpdated}
        </Text>
        <Text style={s.intro}>{document.intro}</Text>

        {document.sections.map((section) => (
          <View key={section.heading} style={s.section}>
            <Text style={s.heading} accessibilityRole="header">
              {section.heading}
            </Text>
            <Text style={s.body}>{section.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 24, paddingTop: 8 },
  backBtn: {
    height: 40,
    width: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 48 },
  title: { fontSize: 26, fontWeight: "800", color: colors.text },
  updated: { fontSize: 13, color: colors.textMuted, marginTop: 6 },
  intro: { fontSize: 15, lineHeight: 22, color: colors.textSecondary, marginTop: 16 },
  section: { marginTop: 20 },
  heading: { fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 6 },
  body: { fontSize: 15, lineHeight: 22, color: colors.textSecondary },
});
