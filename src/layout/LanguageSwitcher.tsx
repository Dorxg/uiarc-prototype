import { useEffect, useId, useRef, useState } from "react";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale, type AppLocale } from "@/i18n/LocaleProvider";
import styles from "./LanguageSwitcher.module.css";

const LOCALES: { id: AppLocale; label: string; short: string }[] = [
  { id: "en", label: "English", short: "EN" },
  { id: "zh-CN", label: "简体中文", short: "简中" },
  { id: "zh-TW", label: "繁體中文", short: "繁中" },
  { id: "ja", label: "日本語", short: "JA" },
  { id: "ko", label: "한국어", short: "KO" },
  { id: "es", label: "Español", short: "ES" },
  { id: "pt-BR", label: "Português", short: "PT" },
  { id: "id", label: "Bahasa Indonesia", short: "ID" },
];

// Only Chinese and English are offered for now. Other locales stay in LOCALES so they can be re-enabled.
const ENABLED_LOCALE_IDS: AppLocale[] = ["en", "zh-CN"];
const MENU_LOCALES = LOCALES.filter((item) => ENABLED_LOCALE_IDS.includes(item.id));

type LanguageSwitcherProps = {
  className?: string;
  /** Which way the list opens; use `up` when the switcher sits at the bottom of the page. */
  placement?: "down" | "up";
};

export function LanguageSwitcher({ className, placement = "down" }: LanguageSwitcherProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const { locale, setLocale } = useLocale();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = LOCALES.find((item) => item.id === locale) ?? LOCALES[0];

  const select = (next: AppLocale) => {
    setLocale(next);
    setOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Language, ${current.label}`}
        onClick={() => setOpen((value) => !value)}
      >
        <UseAnimIcon name="other-earth" size={16} aria-hidden="true" />
        <span className={styles.short}>{current.short}</span>
        <UseAnimIcon
          name="arrows-chevron-down"
          size={14}
          className={styles.chevron}
          data-open={open || undefined}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <ul
          id={listId}
          className={[styles.menu, placement === "up" ? styles.menuUp : ""].filter(Boolean).join(" ")}
          role="listbox"
          aria-label="Select language"
        >
          {MENU_LOCALES.map((item) => {
            const selected = item.id === locale;
            return (
              <li key={item.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  className={styles.option}
                  aria-selected={selected}
                  onClick={() => select(item.id)}
                >
                  <span className={styles.optionLabel}>{item.label}</span>
                  <span className={styles.optionShort}>{item.short}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
