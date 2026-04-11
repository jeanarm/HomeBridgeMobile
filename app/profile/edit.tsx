import { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  Alert,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useMe, useUpdateMe, useUpdateMeMultipart } from "../../src/features/profiles";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useT } from "../../src/i18n";

function getInitials(name?: string) {
  if (!name) return "?";
  return name.split(" ").map((s) => s.charAt(0)).slice(0, 2).join("").toUpperCase();
}

export default function EditProfile() {
  const { t } = useT();
  const qc = useQueryClient();
  const { data: me } = useMe();
  const { mutateAsync: updateJson, isPending: savingJson } = useUpdateMe();
  const { mutateAsync: updateMultipart, isPending: savingMultipart } = useUpdateMeMultipart();

  const [displayName, setDisplayName] = useState(me?.display_name || "");
  const [city, setCity] = useState(me?.current_city || "");
  const [country, setCountry] = useState(me?.country_of_origin || "");
  const [profession, setProfession] = useState(me?.profession || "");
  const [bio, setBio] = useState(me?.bio || "");
  const [languagesCSV, setLanguagesCSV] = useState(
    Array.isArray(me?.languages) && me!.languages.length ? me!.languages.join(", ") : ""
  );

  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  const parsedLanguages = useMemo(
    () => languagesCSV.split(",").map((s) => s.trim()).filter(Boolean),
    [languagesCSV]
  );

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t("editProfile.permissionNeeded"), t("editProfile.permissionMessage"));
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.length) setAvatarUri(res.assets[0].uri);
  };

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/profile");
    }
  };

  const onSave = async () => {
    try {
      const body: Record<string, any> = {};
      if (displayName.trim()) body.display_name = displayName.trim();
      if (city.trim()) body.current_city = city.trim();
      if (country.trim()) body.country_of_origin = country.trim();
      if (profession.trim()) body.profession = profession.trim();
      body.bio = bio ?? "";
      if (parsedLanguages.length) body.languages = parsedLanguages;

      await updateJson(body);

      if (avatarUri) {
        const filename = avatarUri.split("/").pop() || `avatar-${Date.now()}.jpg`;
        const type = filename.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
        const form = new FormData();
        // @ts-ignore React Native FormData type
        form.append("avatar", { uri: avatarUri, name: filename, type });
        await updateMultipart(form);
      }

      qc.invalidateQueries({ queryKey: ["me"] });
      Alert.alert(t("editProfile.saved"), t("editProfile.savedMessage"));
      goBack();
    } catch (e: any) {
      const msg =
        e?.response?.data?.detail ||
        e?.message ||
        "Update failed. Please check your network and try again.";
      Alert.alert(t("editProfile.failed"), msg);
    }
  };

  if (!me) return null;

  const saving = savingJson || savingMultipart;
  const displayAvatar = avatarUri || me.avatar;
  const initials = getInitials(me.display_name);

  return (
    <SafeAreaView className="flex-1 bg-sand-50">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.select({ ios: "padding", android: undefined })}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-row items-center px-5 pt-3 pb-4">
            <Pressable
              onPress={goBack}
              hitSlop={12}
              className="h-10 w-10 rounded-full bg-white items-center justify-center border border-sand-200"
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <Ionicons name="chevron-back" size={20} color="#0FA3B1" />
            </Pressable>
            <Text className="text-xl font-bold text-ink-900 ml-3">{t("editProfile.title")}</Text>
          </View>

          <View className="items-center mb-6">
            <View
              className="rounded-full bg-accent/10 items-center justify-center overflow-hidden border-[3px] border-accent/25"
              style={{ width: 100, height: 100, borderRadius: 50 }}
            >
              {displayAvatar ? (
                <Image source={{ uri: displayAvatar }} style={{ width: "100%", height: "100%" }} />
              ) : (
                <Text className="text-accent font-extrabold text-2xl">{initials}</Text>
              )}
            </View>
            <Pressable
              onPress={pickAvatar}
              className="mt-3 flex-row items-center bg-accent/10 rounded-xl px-4 py-2"
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <Ionicons name="camera-outline" size={16} color="#0FA3B1" />
              <Text className="text-accent font-semibold ml-1.5 text-sm">{t("editProfile.changePhoto")}</Text>
            </Pressable>
          </View>

          <View className="px-5">
            <FieldLabel icon="person-outline">{t("editProfile.displayName")}</FieldLabel>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              className="border border-sand-200 rounded-2xl px-4 py-3.5 bg-white mb-4 text-ink-900"
              placeholder="e.g. Armel N."
              placeholderTextColor="#9CA3AF"
            />

            <FieldLabel icon="flag-outline">{t("editProfile.countryOfOrigin")}</FieldLabel>
            <TextInput
              value={country}
              onChangeText={setCountry}
              className="border border-sand-200 rounded-2xl px-4 py-3.5 bg-white mb-4 text-ink-900"
              placeholder="e.g. Burundi"
              placeholderTextColor="#9CA3AF"
            />

            <FieldLabel icon="location-outline">{t("editProfile.currentCity")}</FieldLabel>
            <TextInput
              value={city}
              onChangeText={setCity}
              className="border border-sand-200 rounded-2xl px-4 py-3.5 bg-white mb-4 text-ink-900"
              placeholder="e.g. Osaka"
              placeholderTextColor="#9CA3AF"
            />

            <FieldLabel icon="briefcase-outline">{t("editProfile.profession")}</FieldLabel>
            <TextInput
              value={profession}
              onChangeText={setProfession}
              className="border border-sand-200 rounded-2xl px-4 py-3.5 bg-white mb-4 text-ink-900"
              placeholder="e.g. Software Engineer"
              placeholderTextColor="#9CA3AF"
            />

            <FieldLabel icon="language-outline">{t("editProfile.languages")}</FieldLabel>
            <TextInput
              value={languagesCSV}
              onChangeText={setLanguagesCSV}
              className="border border-sand-200 rounded-2xl px-4 py-3.5 bg-white text-ink-900"
              placeholder={t("editProfile.languagesPlaceholder")}
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
            />
            {parsedLanguages.length ? (
              <View className="flex-row flex-wrap gap-2 mt-2 mb-4">
                {parsedLanguages.map((lang, idx) => (
                  <View key={`${lang}-${idx}`} className="bg-accent/8 border border-accent/20 rounded-xl px-3 py-1.5">
                    <Text className="text-accent text-sm font-medium">{lang}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <View className="mb-4" />
            )}

            <FieldLabel icon="document-text-outline">{t("editProfile.bio")}</FieldLabel>
            <TextInput
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={4}
              className="border border-sand-200 rounded-2xl px-4 py-3.5 bg-white mb-6 text-ink-900"
              placeholder={t("editProfile.bioPlaceholder")}
              placeholderTextColor="#9CA3AF"
              textAlignVertical="top"
              style={{ minHeight: 100 }}
            />

            <Pressable
              onPress={onSave}
              disabled={saving}
              className={`rounded-2xl py-4 items-center ${saving ? "bg-primary/50" : "bg-primary"}`}
              style={({ pressed }) => ({ opacity: pressed && !saving ? 0.85 : 1 })}
            >
              <Text className="text-white font-semibold text-[16px]">
                {saving ? t("editProfile.saving") : t("editProfile.save")}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FieldLabel({ children, icon }: { children: string; icon: string }) {
  return (
    <View className="flex-row items-center mb-1.5">
      <Ionicons name={icon as any} size={14} color="#0FA3B1" />
      <Text className="text-ink-700 text-sm font-medium ml-1.5">{children}</Text>
    </View>
  );
}
