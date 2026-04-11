import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Platform, NativeModules } from "react-native";
import * as SecureStore from "expo-secure-store";
import translations, { Lang, TranslationKey } from "./translations";

// ── Helpers ────────────────────────────────────────────────

const STORAGE_KEY = "app_lang";
const SUPPORTED: Lang[] = ["en", "fr"];

/**
 * Detect the device locale and map it to a supported language.
 * Falls back to "en" if the locale is unsupported or undetectable.
 */
function getDeviceLang(): Lang {
  try {
    let locale: string | undefined;

    if (Platform.OS === "ios") {
      locale =
        NativeModules.SettingsManager?.settings?.AppleLocale ??
        NativeModules.SettingsManager?.settings?.AppleLanguages?.[0];
    } else if (Platform.OS === "android") {
      locale = NativeModules.I18nManager?.localeIdentifier;
    }

    // Web / fallback – use Intl if available
    if (!locale && typeof Intl !== "undefined") {
      locale = Intl.DateTimeFormat().resolvedOptions().locale;
    }

    if (locale) {
      const prefix = locale.replace(/_.*/, "").replace(/-.*/, "").toLowerCase();
      if (SUPPORTED.includes(prefix as Lang)) {
        return prefix as Lang;
      }
    }
  } catch {
    // Swallow – fall through to default
  }
  return "en";
}

// ── Context ────────────────────────────────────────────────

interface I18nContextValue {
  /** Translate a key to the current language. */
  t: (key: TranslationKey) => string;
  /** Current language code. */
  lang: Lang;
  /** Switch to another language (persisted in SecureStore). */
  setLang: (lang: Lang) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

// ── Provider ───────────────────────────────────────────────

interface I18nProviderProps {
  children: React.ReactNode;
}

/**
 * Wrap your app root with `<I18nProvider>` to make `useT()` available
 * in every screen component.
 *
 * ```tsx
 * <I18nProvider>
 *   <App />
 * </I18nProvider>
 * ```
 */
export function I18nProvider({ children }: I18nProviderProps) {
  const [lang, setLangState] = useState<Lang>(getDeviceLang());
  const [ready, setReady] = useState(false);

  // On mount, try to load persisted language preference.
  useEffect(() => {
    (async () => {
      try {
        const stored = await SecureStore.getItemAsync(STORAGE_KEY);
        if (stored && SUPPORTED.includes(stored as Lang)) {
          setLangState(stored as Lang);
        }
      } catch {
        // Ignore read errors – keep device default
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    SecureStore.setItemAsync(STORAGE_KEY, next).catch(() => {});
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return translations[lang][key] ?? translations.en[key] ?? key;
    },
    [lang],
  );

  // Avoid flash of wrong language – render nothing until persisted value is loaded.
  if (!ready) return null;

  return React.createElement(
    I18nContext.Provider,
    { value: { t, lang, setLang } },
    children,
  );
}

// ── Hook ───────────────────────────────────────────────────

/**
 * Access translations anywhere inside `<I18nProvider>`.
 *
 * ```ts
 * const { t, lang, setLang } = useT();
 * <Text>{t("landing.title")}</Text>
 * ```
 */
export function useT(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useT() must be used inside <I18nProvider>");
  }
  return ctx;
}

export type { Lang, TranslationKey };
