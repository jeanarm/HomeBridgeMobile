import { Link } from "expo-router";
import { View, Text, Image } from "react-native";
import Button from "../src/components/Button";

export default function Landing() {
  return (
    <View className="flex-1 bg-sand-50">
      <View className="flex-1 items-center justify-center px-8">
        {/* Title & subtitle */}
        <Text className="text-4xl font-extrabold text-accent tracking-tight text-center">
          Belongia
        </Text>
        <Text className="text-base text-ink-500 text-center mt-2">
        Find your people. Feel at home.
        </Text>

        {/* Teal underline */}
        <View className="h-1.5 w-24 bg-primary/90 rounded-full mt-4" />

        {/* Value bullets */}
        <View className="mt-10 w-full">
          <Feature text="Find people from your home or nearby country" />
          <Feature text="Chat privately & plan meetups" />
          <Feature text="Share tips about work, housing & life" />
        </View>

        {/* CTAs */}
        <View className="mt-10 w-full">
          <Link href="/(auth)/sign-up" asChild>
            <Button title="Create Account" />
          </Link>

          <View className="h-3" />

          {/* Teal outline variant */}
          <Link href="/(auth)/sign-in" asChild>
            <Button title="Sign In" variant="outline" />
          </Link>
        </View>

        {/* Footer note */}
        <Text className="text-ink-300 text-xs mt-10">
          By continuing you agree to our Terms & Privacy.
        </Text>
      </View>
    </View>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <View className="flex-row items-center mb-3">
      <View className="h-2.5 w-2.5 rounded-full bg-primary mr-3" />
      <Text className="text-ink-700">{text}</Text>
    </View>
  );
}