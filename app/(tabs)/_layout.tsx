import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Platform } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useT } from "../../src/i18n";
import { conversations } from "../../src/api/endpoints";

export default function TabsLayout() {
  const { t } = useT();

  const { data: convos } = useQuery({
    queryKey: ["conversations"],
    queryFn: conversations,
    staleTime: 15_000,
    refetchInterval: 30_000,
  });
  const unread = Array.isArray(convos)
    ? convos.reduce((sum: number, c: any) => sum + (c.unread_count ?? 0), 0)
    : 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#0FA3B1",
        tabBarInactiveTintColor: "#9CA3AF",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#FFE9D6",
          borderTopWidth: 1,
          paddingBottom: Platform.OS === "ios" ? 24 : 8,
          paddingTop: 8,
          height: Platform.OS === "ios" ? 88 : 64,
          elevation: 0,
          shadowColor: "#0E1B2A",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.04,
          shadowRadius: 8,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: "600", marginTop: 2 },
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="discovery"
        options={{
          title: t("tabs.discover"),
          tabBarIcon: ({ color }) => <Ionicons name="people-outline" color={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="events"
        options={{
          title: t("tabs.events"),
          tabBarIcon: ({ color }) => <Ionicons name="calendar-outline" color={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: t("tabs.messages"),
          tabBarIcon: ({ color }) => <Ionicons name="chatbubble-outline" color={color} size={22} />,
          tabBarBadge: unread > 0 ? (unread > 99 ? "99+" : unread) : undefined,
          tabBarBadgeStyle: {
            backgroundColor: "#FF6B3D",
            color: "#FFF",
            fontSize: 10,
            fontWeight: "700",
          },
        }}
      />
      <Tabs.Screen
        name="opportunities"
        options={{
          title: t("tabs.opportunities"),
          tabBarIcon: ({ color }) => <Ionicons name="briefcase-outline" color={color} size={22} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t("tabs.profile"),
          tabBarIcon: ({ color }) => <Ionicons name="person-outline" color={color} size={22} />,
        }}
      />
    </Tabs>
  );
}
