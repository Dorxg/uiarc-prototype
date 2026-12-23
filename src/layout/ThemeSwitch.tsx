import { UseAnimIcon } from "@/components/UseAnimIcon";
import { GlassLayer, type GlassOptics } from "@/components/liquid-glass/glass-layer";
import { useLocale } from "@/i18n/LocaleProvider";
import { KindLens } from "@/pages/home/KindGlass";
import styles from "./ThemeSwitch.module.css";

type Theme = "light" | "dark";

const TRACK_GLASS: GlassOptics = { saturation: 1.4, light: 0.8, rim: 1, fresnel: 0.9, borderAlpha: 0.3 };

const OPTIONS: { value: Theme; icon: string }[] = [
  { value: "light", icon: "nature-sun" },
  { value: "dark", icon: "nature-moon" },
];

/** Top-bar light/dark switch in liquid glass. `value` is the theme on screen, not the saved preference. */
export function ThemeSwitch({ value, onChange }: { value: Theme; onChange: (next: Theme) => void }) {
  const { t } = useLocale();
  return (
    <div className={styles.track} data-glass-host="">
      <GlassLayer material="clear" tint={0.35} blur={3} pull={false} optics={TRACK_GLASS} />
      <div className={styles.options} role="radiogroup" aria-label={t.userMenu.theme} data-glass-host="">
        <KindLens value={value} />
        {OPTIONS.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={t.userMenu[option.value]}
              title={t.userMenu[option.value]}
              className={styles.option}
              // It works like a switch: a press anywhere flips the theme, the lit side included.
              onClick={() => onChange(value === "dark" ? "light" : "dark")}
            >
              {active ? <span className={styles.thumb} data-glass-highlight="" /> : null}
              <span className={styles.icon} aria-hidden="true">
                <UseAnimIcon name={option.icon} size={15} hoverPlay={false} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
