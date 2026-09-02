import { useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  useWindowDimensions,
  StyleSheet,
  ViewToken,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useT } from "../src/i18n";
import { hapticLight, hapticSuccess } from "../src/utils/haptics";
import { colors } from "../src/theme/colors";

const SLIDES = [
  { icon: "people" as const, tint: "#0FA3B1", titleKey: "onboarding.s1Title", bodyKey: "onboarding.s1Body" },
  { icon: "calendar" as const, tint: "#FF6B3D", titleKey: "onboarding.s2Title", bodyKey: "onboarding.s2Body" },
  { icon: "chatbubbles" as const, tint: "#6C5CE7", titleKey: "onboarding.s3Title", bodyKey: "onboarding.s3Body" },
  { icon: "briefcase" as const, tint: "#16A34A", titleKey: "onboarding.s4Title", bodyKey: "onboarding.s4Body" },
];

export const ONBOARDING_KEY = "onboarding_seen";

export default function Onboarding() {
  const { t } = useT();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  const finish = async () => {
    hapticSuccess();
    await SecureStore.setItemAsync(ONBOARDING_KEY, "1").catch(() => {});
    router.replace("/(tabs)/discovery");
  };

  const next = () => {
    hapticLight();
    if (isLast) {
      finish();
    } else {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    }
  };

  return (
    <SafeAreaView style={st.safe}>
      <View style={st.topBar}>
        <Pressable
          onPress={finish}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t("onboarding.skip")}
        >
          <Text style={st.skip}>{t("onboarding.skip")}</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.titleKey}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        renderItem={({ item }) => (
          <View style={[st.slide, { width }]}>
            <View style={[st.iconWrap, { backgroundColor: item.tint + "1A" }]}>
              <Ionicons name={item.icon} size={64} color={item.tint} />
            </View>
            <Text style={st.title} accessibilityRole="header">
              {t(item.titleKey as any)}
            </Text>
            <Text style={st.body}>{t(item.bodyKey as any)}</Text>
          </View>
        )}
      />

      <View style={st.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[st.dot, i === index && st.dotActive]} />
        ))}
      </View>

      <View style={st.footer}>
        <Pressable
          onPress={next}
          style={({ pressed }) => [st.nextBtn, { opacity: pressed ? 0.85 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel={isLast ? t("onboarding.start") : t("onboarding.next")}
        >
          <Text style={st.nextText}>{isLast ? t("onboarding.start") : t("onboarding.next")}</Text>
          <Ionicons name={isLast ? "checkmark" : "arrow-forward"} size={18} color="#FFF" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topBar: { flexDirection: "row", justifyContent: "flex-end", paddingHorizontal: 24, paddingTop: 8 },
  skip: { color: colors.textMuted, fontSize: 15, fontWeight: "600" },
  slide: { alignItems: "center", justifyContent: "center", paddingHorizontal: 40 },
  iconWrap: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 36,
  },
  title: { fontSize: 26, fontWeight: "800", color: colors.text, textAlign: "center" },
  body: { fontSize: 16, lineHeight: 24, color: colors.textSecondary, textAlign: "center", marginTop: 12 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 8, marginBottom: 24 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.primary, width: 22 },
  footer: { paddingHorizontal: 24, paddingBottom: 16 },
  nextBtn: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
});
