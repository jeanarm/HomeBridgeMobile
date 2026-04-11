import { Link } from "expo-router";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Button from "../src/components/Button";
import { useT } from "../src/i18n";

export default function Landing() {
  const { t } = useT();

  return (
    <LinearGradient
      colors={["#FFF7EE", "#FFF3E6", "#E6F7F9"]}
      locations={[0, 0.5, 1]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={{ flex: 1 }}
    >
      <SafeAreaView className="flex-1">
        <View className="flex-1 items-center justify-center px-8">
          <View className="items-center mb-6">
            <LinearGradient
              colors={["#FF6B3D", "#FF8A63"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                width: 72, height: 72, borderRadius: 22,
                alignItems: "center", justifyContent: "center",
                shadowColor: "#FF6B3D", shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.25, shadowRadius: 12, elevation: 6,
              }}
            >
              <Ionicons name="home" size={32} color="white" />
            </LinearGradient>
          </View>

          <Text className="text-4xl font-extrabold text-ink-900 tracking-tight text-center">
            {t("landing.title")}
          </Text>
          <Text className="text-base text-ink-500 text-center mt-2 leading-6">
            {t("landing.subtitle")}
          </Text>

          <View className="flex-row items-center mt-5">
            <View className="h-1 w-5 bg-primary/30 rounded-full" />
            <View className="h-1 w-10 bg-primary rounded-full mx-1.5" />
            <View className="h-1 w-5 bg-primary/30 rounded-full" />
          </View>

          <View className="mt-10 w-full">
            <Feature icon="people" color="#FF6B3D" bg="bg-primary/10" text={t("landing.bullet1")} />
            <Feature icon="chatbubbles" color="#0FA3B1" bg="bg-accent/10" text={t("landing.bullet2")} />
            <Feature icon="bulb" color="#F59E0B" bg="bg-warn/10" text={t("landing.bullet3")} />
          </View>

          <View className="mt-10 w-full">
            <Link href="/(auth)/sign-up" asChild>
              <Button title={t("landing.getStarted")} />
            </Link>
            <View className="h-3" />
            <Link href="/(auth)/sign-in" asChild>
              <Button title={t("landing.haveAccount")} variant="outline" />
            </Link>
            <View className="mt-5">
              <Link href="/(auth)/forgot" asChild>
                <Text className="text-ink-400 text-center text-sm">{t("landing.forgotPassword")}</Text>
              </Link>
            </View>
          </View>

          <Text className="text-ink-300 text-xs mt-10 text-center leading-4">
            {t("landing.legal")}
          </Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

function Feature({ text, icon, color, bg }: { text: string; icon: string; color: string; bg: string }) {
  return (
    <View className="flex-row items-center mb-4">
      <View className={`h-11 w-11 rounded-2xl ${bg} items-center justify-center mr-4`}>
        <Ionicons name={icon as any} size={22} color={color} />
      </View>
      <Text className="text-ink-700 flex-1 text-[15px] leading-5">{text}</Text>
    </View>
  );
}
