import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { resolveCatalog, type AppLocale, type MessageTree } from "./messages";

const STORAGE_KEY = "uiarc-locale";

const LOCALES: AppLocale[] = ["en", "zh-CN", "zh-TW", "ja", "ko", "es", "pt-BR", "id"];

function isLocale(value: string | null | undefined): value is AppLocale {
  return LOCALES.includes(value as AppLocale);
}

export function readStoredLocale(): AppLocale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    /* ignore */
  }
  return "zh-CN";
}

function writeLocale(locale: AppLocale) {
  document.documentElement.lang = locale === "en" ? "en" : locale;
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }
}

type LocaleContextValue = {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => void;
  messages: MessageTree;
  t: MessageTree;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>(() =>
    typeof document === "undefined" ? "zh-CN" : readStoredLocale(),
  );

  useEffect(() => {
    writeLocale(locale);
  }, [locale]);

  const setLocale = useCallback((next: AppLocale) => {
    setLocaleState(next);
    writeLocale(next);
  }, []);

  const messages = useMemo(() => resolveCatalog(locale), [locale]);

  const value = useMemo(
    () => ({ locale, setLocale, messages, t: messages }),
    [locale, setLocale, messages],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}

export type { AppLocale };
