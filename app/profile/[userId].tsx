import { useLocalSearchParams, router } from "expo-router";
import { View, Text, ActivityIndicator, Pressable, Image, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useProfileDetail } from "../../src/features/profiles";
import { useStartConversation } from "../../src/features/messaging";
import { blockUser, reportUser } from "../../src/api/endpoints";
import { useT } from "../../src/i18n";

function getInitials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map((s) => s.charAt(0)).slice(0, 2).join("").toUpperCase();
}

export default function PublicProfile() {
  const { t } = useT();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const id = Number(userId);
  const { data, isLoading } = useProfileDetail(id);
  const { mutateAsync: start, isPending } = useStartConversation();

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/discovery");
    }
  };

  if (isLoading || !data) {
    return (
      <SafeAreaView className="flex-1 bg-sand-50 items-center justify-center">
        <ActivityIndicator color="#0FA3B1" />
      </SafeAreaView>
    );
  }

  const onMessage = async () => {
    const convo = await start(id);
    router.replace(`/chat/${convo.id}`);
  };

  const initials = getInitials(data.display_name);
  const langs = Array.isArray(data.languages) ? data.languages : [];

  return (
    <SafeAreaView className="flex-1 bg-sand-50">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="px-5 pt-3 pb-2">
          <Pressable
            onPress={goBack}
            hitSlop={12}
            className="h-10 w-10 rounded-full bg-white items-center justify-center border border-sand-200"
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
          </Pressable>
        </View>

        <LinearGradient
          colors={["#FFF7EE", "#E6F7F9"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="items-center pt-4 pb-8 mx-4 rounded-3xl"
        >
          <View
            className="rounded-full bg-white items-center justify-center overflow-hidden border-[3px] border-accent/25"
            style={{ width: 90, height: 90, borderRadius: 45 }}
          >
            {data.avatar ? (
              <Image source={{ uri: data.avatar }} style={{ width: "100%", height: "100%" }} />
            ) : (
              <Text className="text-accent font-extrabold text-2xl">{initials}</Text>
            )}
          </View>
          <Text className="text-2xl font-extrabold text-ink-900 mt-4 text-center px-6">
            {data.display_name}
          </Text>
          {(data.profession || data.current_city) && (
            <View className="flex-row items-center mt-1.5 flex-wrap justify-center px-6">
              {data.profession && (
                <View className="flex-row items-center">
                  <Ionicons name="briefcase-outline" size={13} color="#4B5563" />
                  <Text className="text-ink-500 text-sm ml-1">{data.profession}</Text>
                </View>
              )}
              {data.profession && data.current_city && (
                <Text className="text-ink-300 mx-2">{"\u00B7"}</Text>
              )}
              {data.current_city && (
                <View className="flex-row items-center">
                  <Ionicons name="location-outline" size={13} color="#0FA3B1" />
                  <Text className="text-accent text-sm ml-1">{data.current_city}</Text>
                </View>
              )}
            </View>
          )}
        </LinearGradient>

        <View className="px-5 mt-5">
          {langs.length > 0 && (
            <View className="flex-row flex-wrap gap-2 mb-5">
              {langs.map((lg: string, idx: number) => (
                <View key={`${lg}-${idx}`} className="bg-accent/8 border border-accent/20 rounded-xl px-3 py-1.5">
                  <Text className="text-accent text-sm font-medium">{lg}</Text>
                </View>
              ))}
            </View>
          )}

          {!!data.bio && (
            <View className="bg-white rounded-2xl px-4 py-4 border border-sand-200 shadow-sm mb-5">
              <Text className="text-ink-700 font-semibold text-sm mb-1.5">{t("publicProfile.about")}</Text>
              <Text className="text-ink-900 text-[15px] leading-6">{data.bio}</Text>
            </View>
          )}

          <Pressable
            onPress={onMessage}
            disabled={isPending}
            className={`rounded-2xl py-4 items-center ${isPending ? "bg-primary/50" : "bg-primary"}`}
            style={({ pressed }) => ({ opacity: pressed && !isPending ? 0.85 : 1 })}
          >
            <View className="flex-row items-center">
              <Ionicons name="chatbubble-outline" size={18} color="white" />
              <Text className="text-white font-semibold ml-2 text-[16px]">
                {isPending ? t("publicProfile.opening") : t("publicProfile.sendMessage")}
              </Text>
            </View>
          </Pressable>

          <View className="flex-row mt-3 gap-3">
            <Pressable
              onPress={() => {
                Alert.alert(
                  t("messages.report"),
                  t("messages.reportHint"),
                  [
                    { text: t("messages.cancel"), style: "cancel" },
                    {
                      text: t("messages.report"),
                      onPress: async () => {
                        try {
                          await reportUser(id, "inappropriate");
                          Alert.alert(t("messages.done"), t("messages.reportSuccess"));
                        } catch {}
                      },
                    },
                  ],
                );
              }}
              className="flex-1 rounded-2xl py-3.5 items-center border border-amber-400"
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
            >
              <View className="flex-row items-center">
                <Ionicons name="flag-outline" size={16} color="#D97706" />
                <Text className="text-amber-600 font-semibold ml-1.5 text-[15px]">
                  {t("messages.report")}
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                Alert.alert(
                  t("messages.blockUser"),
                  "",
                  [
                    { text: t("messages.cancel"), style: "cancel" },
                    {
                      text: t("messages.block"),
                      style: "destructive",
                      onPress: async () => {
                        try {
                          await blockUser(id);
                          Alert.alert(t("messages.done"), t("messages.blocked"));
                          goBack();
                        } catch {}
                      },
                    },
                  ],
                );
              }}
              className="flex-1 rounded-2xl py-3.5 items-center border border-red-400"
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
            >
              <View className="flex-row items-center">
                <Ionicons name="ban-outline" size={16} color="#DC2626" />
                <Text className="text-red-600 font-semibold ml-1.5 text-[15px]">
                  {t("messages.block")}
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
