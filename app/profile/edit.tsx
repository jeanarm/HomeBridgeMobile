// app/profile/edit.tsx
import { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  Alert,
  Pressable,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  useMe,
  useUpdateMe,
  useUpdateMeMultipart,
} from "../../src/features/profiles";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";

export default function EditProfile() {
  const qc = useQueryClient();
  const { data: me } = useMe();
  const { mutateAsync: updateJson, isPending: savingJson } = useUpdateMe();
  const { mutateAsync: updateMultipart, isPending: savingMultipart } =
    useUpdateMeMultipart();

  // text fields
  const [displayName, setDisplayName] = useState(me?.display_name || "");
  const [city, setCity] = useState(me?.current_city || "");
  const [country, setCountry] = useState(me?.country_of_origin || "");
  const [profession, setProfession] = useState(me?.profession || "");
  const [bio, setBio] = useState(me?.bio || "");
  const [languagesCSV, setLanguagesCSV] = useState(
    Array.isArray(me?.languages) && me!.languages.length
      ? me!.languages.join(", ")
      : ""
  );

  // avatar local state
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  const parsedLanguages = useMemo(
    () =>
      languagesCSV
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [languagesCSV]
  );

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Permission needed",
        "Allow photo access to upload an avatar."
      );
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

  const onSave = async () => {
    try {
      // Minimal payload (omit empties)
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
        const type = filename.toLowerCase().endsWith(".png")
          ? "image/png"
          : "image/jpeg";
        const form = new FormData();
        // @ts-ignore React Native FormData type
        form.append("avatar", { uri: avatarUri, name: filename, type });
        await updateMultipart(form);
      }

      // Make sure Profile tab shows fresh data on return
      qc.invalidateQueries({ queryKey: ["me"] });

      Alert.alert("Saved", "Your profile has been updated.");
      router.back();
    } catch (e: any) {
      const msg =
        e?.response?.data?.detail ||
        e?.message ||
        "Update failed. Please check your network and try again.";
      Alert.alert("Update failed", msg);
    }
  };

  if (!me) return null;

  const saving = savingJson || savingMultipart;

  return (
    <ScrollView
      className="flex-1 bg-sand-50 px-4 pt-6"
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <Text className="text-xl font-bold text-ink-900 mb-4">Edit Profile</Text>

      {/* Avatar */}
      <View className="items-center mb-5">
        <Image
          source={{
            uri: avatarUri || me.avatar || "https://via.placeholder.com/120",
          }}
          style={{ width: 120, height: 120, borderRadius: 60 }}
        />
        <Pressable
          onPress={pickAvatar}
          className="mt-3 bg-accent rounded-xl px-4 py-2"
        >
          <Text className="text-white font-semibold">Change Avatar</Text>
        </Pressable>
      </View>

      {/* Display name */}
      <Label>Display Name</Label>
      <TextInput
        value={displayName}
        onChangeText={(t: string) => setDisplayName(t)}
        className="border border-ink-300 rounded-xl px-3 py-3 bg-white mb-3"
        placeholder="e.g. Armel N."
      />

      {/* Country of origin */}
      <Label>Country of Origin</Label>
      <TextInput
        value={country}
        onChangeText={(t: string) => setCountry(t)}
        className="border border-ink-300 rounded-xl px-3 py-3 bg-white mb-3"
        placeholder="e.g. Burundi"
      />

      {/* Current city */}
      <Label>Current City</Label>
      <TextInput
        value={city}
        onChangeText={(t: string) => setCity(t)}
        className="border border-ink-300 rounded-xl px-3 py-3 bg-white mb-3"
        placeholder="e.g. Osaka"
      />

      {/* Profession */}
      <Label>Profession</Label>
      <TextInput
        value={profession}
        onChangeText={(t: string) => setProfession(t)}
        className="border border-ink-300 rounded-xl px-3 py-3 bg-white mb-3"
        placeholder="e.g. Software Engineer"
      />

      {/* Languages */}
      <Label>Languages</Label>
      <TextInput
        value={languagesCSV}
        onChangeText={(t: string) => setLanguagesCSV(t)}
        className="border border-ink-300 rounded-xl px-3 py-3 bg-white"
        placeholder="Comma-separated, e.g. en, fr, kiny"
        autoCapitalize="none"
      />
      {parsedLanguages.length ? (
        <View className="flex-row flex-wrap mt-2 mb-3">
          {parsedLanguages.map((lang, idx) => (
            <View
              key={`${lang}-${idx}`}
              className="bg-accent/10 border border-accent/40 rounded-xl px-2 py-1 mr-2 mb-2"
            >
              <Text className="text-accent text-xs">{lang}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View className="mb-3" />
      )}

      {/* Bio */}
      <Label>Bio</Label>
      <TextInput
        value={bio}
        onChangeText={(t: string) => setBio(t)}
        multiline
        numberOfLines={4}
        className="border border-ink-300 rounded-xl px-3 py-3 bg-white mb-6"
        placeholder="Tell people about you..."
      />

      {/* Save */}
      <Pressable
        onPress={onSave}
        disabled={saving}
        className={`mb-10 rounded-xl py-3 items-center ${
          saving ? "bg-primary/60" : "bg-primary"
        }`}
      >
        <Text className="text-white font-semibold">
          {saving ? "Saving..." : "Save Changes"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function Label({ children }: { children: string }) {
  return <Text className="text-ink-700 mb-1">{children}</Text>;
}