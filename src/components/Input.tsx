import { TextInput, View, Text } from "react-native";

export default function Input({ label, ...props }: { label?: string } & any) {
  return (
    <View style={{ marginBottom: 14 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1,
          borderColor: "#FFE9D6",
          borderRadius: 16,
          backgroundColor: "#FFFFFF",
          paddingHorizontal: 14,
        }}
      >
        {label ? (
          <Text
            style={{
              color: "#1F2A37",
              fontSize: 13,
              fontWeight: "600",
              marginRight: 8,
              minWidth: 70,
            }}
          >
            {label}
          </Text>
        ) : null}
        <TextInput
          style={{
            flex: 1,
            paddingVertical: 14,
            fontSize: 15,
            color: "#0E1B2A",
          }}
          placeholderTextColor="#9CA3AF"
          {...props}
        />
      </View>
    </View>
  );
}
