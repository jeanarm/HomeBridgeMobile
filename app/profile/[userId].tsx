import { useLocalSearchParams, router } from "expo-router";
import { View, Text, ActivityIndicator, Pressable } from "react-native";
import { useProfileDetail } from "../../src/features/profiles";
import { useStartConversation } from "../../src/features/messaging";

export default function PublicProfile() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const id = Number(userId);
  const { data, isLoading } = useProfileDetail(id);
  const { mutateAsync: start, isPending } = useStartConversation();

  if (isLoading || !data) return <ActivityIndicator className="mt-8" />;

  const onMessage = async () => {
    const convo = await start(id);
    router.replace(`/chat/${convo.id}`);
  };

  return (
    <View className="flex-1 bg-sand-50 px-4 pt-8">
      <Text className="text-2xl font-bold text-ink-900">{data.display_name}</Text>
      <Text className="text-ink-500 mt-1">{data.profession || "—"} · {data.current_city || "—"}</Text>
      {!!data.bio && <Text className="mt-4 text-ink-700">{data.bio}</Text>}

      <Pressable onPress={onMessage} disabled={isPending}
        className={`mt-8 rounded-xl py-3 items-center ${isPending?'bg-primary/60':'bg-primary'}`}>
        <Text className="text-white font-semibold">{isPending ? "Opening..." : "Message"}</Text>
      </Pressable>
    </View>
  );
}