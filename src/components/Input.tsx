import { TextInput, View, Text } from "react-native";
export default function Input({ label, ...props }:{label?:string}&any){
  return (
    <View className="mb-4">
      {label ? <Text className="mb-1 text-ink-700">{label}</Text> : null}
      <TextInput className="border border-ink-300 rounded-xl px-3 py-3 bg-white" placeholderTextColor="#9CA3AF" {...props} />
    </View>
  );
}