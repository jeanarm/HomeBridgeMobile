import { Pressable, Text, PressableProps } from "react-native";

type Variant = "primary" | "outline" | "secondary" | "ghost";

type ButtonProps = PressableProps & {
  title: string;
  variant?: Variant;
  textClassName?: string;
};

export default function Button({
  title,
  variant = "primary",
  disabled,
  style,
  textClassName,
  ...rest
}: ButtonProps) {
  const base = "rounded-2xl py-4 items-center border";

  const byVariant: Record<Variant, string> = {
    primary:   `${disabled ? "bg-primary/50" : "bg-primary"} border-transparent`,
    outline:   `bg-transparent ${disabled ? "border-primary/40" : "border-primary"}`,
    secondary: `${disabled ? "bg-accent/50"  : "bg-accent"} border-transparent`,
    ghost:     "bg-transparent border-transparent",
  };

  const textByVariant: Record<Variant, string> = {
    primary:   "text-white",
    outline:   disabled ? "text-primary/50" : "text-primary",
    secondary: "text-white",
    ghost:     "text-primary",
  };

  return (
    <Pressable
      disabled={disabled}
      className={`${base} ${byVariant[variant]}`}
      style={({ pressed }) => [
        { opacity: pressed && !disabled ? 0.85 : 1, transform: [{ scale: pressed && !disabled ? 0.98 : 1 }] },
        typeof style === "function" ? undefined : style,
      ]}
      {...rest}
    >
      <Text className={`${textByVariant[variant]} font-semibold text-[16px] ${textClassName ?? ""}`}>
        {title}
      </Text>
    </Pressable>
  );
}
