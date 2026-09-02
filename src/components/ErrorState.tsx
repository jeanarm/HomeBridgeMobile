import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useT } from "../i18n";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useT();
  return (
    <View style={s.container}>
      <Ionicons name="cloud-offline-outline" size={44} color="#FF6B3D" />
      <Text style={s.message}>{message ?? `${t("errors.genericTitle")}. ${t("errors.genericBody")}`}</Text>
      {onRetry && (
        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [s.button, { opacity: pressed ? 0.8 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel={t("errors.retry")}
        >
          <Ionicons name="refresh-outline" size={18} color="#FFF" />
          <Text style={s.buttonText}>{t("errors.retry")}</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    minHeight: 200,
  },
  message: {
    fontSize: 15,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 12,
    lineHeight: 22,
  },
  button: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0FA3B1",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
