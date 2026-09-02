import { useState, useEffect } from "react";
import { View, Text, Pressable, Image, StyleSheet, Platform, ActivityIndicator, Alert } from "react-native";
import MapView, { Marker, Callout } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { listProfiles, me, startConversation } from "../../src/api/endpoints";
import { useT } from "../../src/i18n";

type MapUser = {
  user_id: number;
  display_name: string;
  avatar?: string | null;
  country_of_origin?: string | null;
  current_city?: string | null;
  profession?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  last_active_at?: string | null;
};

function getInitials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map((s) => s.charAt(0)).slice(0, 2).join("").toUpperCase();
}

// Generate a deterministic but spread-out position based on city/country
// This is a fallback when lat/lng aren't set
function pseudoCoords(userId: number, city?: string | null, country?: string | null): { lat: number; lng: number } {
  const seed = userId * 137 + (city || "").length * 31 + (country || "").length * 17;
  // Default to a central location (can be adjusted per deployment region)
  const baseLat = 35.6762; // Tokyo
  const baseLng = 139.6503;
  const lat = baseLat + ((seed % 100) - 50) * 0.005;
  const lng = baseLng + ((seed % 73) - 36) * 0.005;
  return { lat, lng };
}

export default function MapScreen() {
  const { t } = useT();
  const [users, setUsers] = useState<MapUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [myId, setMyId] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [profiles, meData] = await Promise.all([listProfiles({}), me()]);
        const prof = (meData as any)?.profile ?? meData;
        setMyId(prof?.user_id);
        setUsers(
          profiles
            .filter((p: any) => p.user_id !== prof?.user_id)
            .map((p: any) => ({
              user_id: p.user_id,
              display_name: p.display_name,
              avatar: p.avatar,
              country_of_origin: p.country_of_origin,
              current_city: p.current_city,
              profession: p.profession,
              latitude: p.latitude,
              longitude: p.longitude,
              last_active_at: p.last_active_at,
            }))
        );
      } catch (e: any) {
        if (__DEV__) console.log("Failed to load map data:", e?.message);
      }
      setLoading(false);
    })();
  }, []);

  const onMessage = async (userId: number) => {
    try {
      const convo = await startConversation(userId);
      router.push(`/chat/${convo.id}`);
    } catch (e: any) {
      Alert.alert(t("common.error"), t("map.startConversationError"));
    }
  };

  return (
    <View style={st.root}>
      {/* Header */}
      <View style={st.header}>
        <Pressable
          onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/discovery")}
          style={({ pressed }) => [st.backBtn, { opacity: pressed ? 0.7 : 1 }]}
        >
          <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
        </Pressable>
        <Text style={st.title}>{t("tabs.discover")}</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={st.center}><ActivityIndicator size="large" color="#0FA3B1" /></View>
      ) : (
        <MapView
          style={{ flex: 1 }}
          initialRegion={(() => {
            // Center map on the average of all user coordinates
            const withCoords = users.filter((u) => u.latitude && u.longitude);
            if (withCoords.length === 0) return { latitude: 35.0, longitude: 136.0, latitudeDelta: 5, longitudeDelta: 5 };
            const avgLat = withCoords.reduce((s, u) => s + (u.latitude || 0), 0) / withCoords.length;
            const avgLng = withCoords.reduce((s, u) => s + (u.longitude || 0), 0) / withCoords.length;
            // Calculate zoom to fit all markers
            const lats = withCoords.map((u) => u.latitude!);
            const lngs = withCoords.map((u) => u.longitude!);
            const latDelta = Math.max(0.05, (Math.max(...lats) - Math.min(...lats)) * 1.5);
            const lngDelta = Math.max(0.05, (Math.max(...lngs) - Math.min(...lngs)) * 1.5);
            return { latitude: avgLat, longitude: avgLng, latitudeDelta: latDelta, longitudeDelta: lngDelta };
          })()}
          showsUserLocation
          showsMyLocationButton
        >
          {users.filter((u) => u.latitude && u.longitude).map((u) => {
            const coords = { lat: u.latitude!, lng: u.longitude! };
            const isOnline = u.last_active_at
              ? (Date.now() - new Date(u.last_active_at).getTime()) < 15 * 60 * 1000
              : false;

            return (
              <Marker
                key={u.user_id}
                coordinate={{ latitude: coords.lat, longitude: coords.lng }}
                title={u.display_name}
                description={u.profession || u.current_city || ""}
              >
                {/* Custom marker */}
                <View style={st.marker}>
                  <View style={st.markerAvatar}>
                    {u.avatar ? (
                      <Image source={{ uri: u.avatar }} style={{ width: "100%", height: "100%" }} />
                    ) : (
                      <Text style={st.markerInitials}>{getInitials(u.display_name)}</Text>
                    )}
                    <View style={[st.statusDot, { backgroundColor: isOnline ? "#16A34A" : "#DC2626" }]} />
                  </View>
                  <View style={[st.markerArrow, { borderTopColor: isOnline ? "#16A34A" : "#0FA3B1" }]} />
                </View>

                <Callout onPress={() => router.push(`/profile/${u.user_id}`)} tooltip>
                  <View style={st.callout}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <View style={st.calloutAvatar}>
                        {u.avatar ? (
                          <Image source={{ uri: u.avatar }} style={{ width: "100%", height: "100%" }} />
                        ) : (
                          <Text style={{ color: "#0FA3B1", fontWeight: "700", fontSize: 12 }}>{getInitials(u.display_name)}</Text>
                        )}
                      </View>
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={st.calloutName}>{u.display_name}</Text>
                        {u.profession && <Text style={st.calloutSub}>{u.profession}</Text>}
                        {u.current_city && (
                          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 1 }}>
                            <Ionicons name="location-outline" size={10} color="#0FA3B1" />
                            <Text style={st.calloutLoc}>{u.current_city}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <View style={{ flexDirection: "row", gap: 8, marginTop: 10, justifyContent: "center" }}>
                      <Pressable onPress={() => router.push(`/profile/${u.user_id}`)} style={st.calloutBtn}>
                        <Ionicons name="person-outline" size={18} color="#0FA3B1" />
                      </Pressable>
                      <Pressable onPress={() => onMessage(u.user_id)} style={st.calloutBtnPrimary}>
                        <Ionicons name="chatbubble-outline" size={18} color="#FFF" />
                      </Pressable>
                    </View>
                  </View>
                </Callout>
              </Marker>
            );
          })}
        </MapView>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFF7EE" },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16, paddingTop: Platform.OS === "ios" ? 56 : 16, paddingBottom: 10,
    backgroundColor: "#FFF7EE",
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)", borderWidth: 1, borderColor: "#FFE9D6",
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 18, fontWeight: "700", color: "#0E1B2A" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  marker: { alignItems: "center" },
  markerAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "#FFF", alignItems: "center", justifyContent: "center",
    overflow: "hidden", borderWidth: 3, borderColor: "#0FA3B1",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, shadowRadius: 4, elevation: 4,
  },
  markerInitials: { color: "#0FA3B1", fontWeight: "700", fontSize: 14 },
  statusDot: {
    position: "absolute", bottom: 0, right: 0,
    width: 12, height: 12, borderRadius: 6,
    borderWidth: 2, borderColor: "#FFF",
  },
  markerArrow: {
    width: 0, height: 0,
    borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 10,
    borderLeftColor: "transparent", borderRightColor: "transparent",
    borderTopColor: "#0FA3B1", marginTop: -1,
  },
  callout: {
    backgroundColor: "#FFF", borderRadius: 16, padding: 12,
    minWidth: 220, maxWidth: 300,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 8, elevation: 4,
  },
  calloutAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center",
    overflow: "hidden", borderWidth: 2, borderColor: "rgba(15,163,177,0.2)",
  },
  calloutName: { fontSize: 15, fontWeight: "700", color: "#0E1B2A" },
  calloutSub: { fontSize: 12, color: "#6B7280", marginTop: 1 },
  calloutLoc: { fontSize: 11, color: "#0FA3B1", marginLeft: 3 },
  calloutBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "rgba(15,163,177,0.1)", borderWidth: 1, borderColor: "rgba(15,163,177,0.2)",
    alignItems: "center", justifyContent: "center",
  },
  calloutBtnPrimary: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#FF6B3D",
    alignItems: "center", justifyContent: "center",
  },
});
