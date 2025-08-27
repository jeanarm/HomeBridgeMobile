// src/components/Button.tsx
import { Pressable, Text, PressableProps } from "react-native";

type Variant = "primary" | "outline" | "secondary" | "ghost";

type ButtonProps = PressableProps & {
  title: string;
  variant?: Variant;
  textClassName?: string; // extra classes for the <Text>
};

export default function Button({
  title,
  variant = "primary",
  disabled,
  style,
  textClassName,
  ...rest
}: ButtonProps) {
  const base =
    "rounded-xl py-3 items-center active:opacity-90 border";

  const byVariant: Record<Variant, string> = {
    primary:   `${disabled ? "bg-primary/60" : "bg-primary"} border-transparent`,
    outline:   "bg-transparent border-primary",
    secondary: `${disabled ? "bg-accent/60"  : "bg-accent"} border-transparent`,
    ghost:     "bg-transparent border-transparent",
  };

  const textByVariant: Record<Variant, string> = {
    primary:   "text-white",
    outline:   "text-primary",
    secondary: "text-white",
    ghost:     "text-primary",
  };

  return (
    <Pressable
      disabled={disabled}
      className={`${base} ${byVariant[variant]}`}
      style={style}
      {...rest}
    >
      <Text className={`${textByVariant[variant]} font-semibold ${textClassName ?? ""}`}>
        {title}
      </Text>
    </Pressable>
  );
}