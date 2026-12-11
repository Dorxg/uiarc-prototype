import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
} from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/Icon";
import { buildAnimationCSS, type ThemeToggleAnimation } from "./ThemeAnimation";
import styles from "./ThemeToggle.module.css";

export type ResolvedTheme = "light" | "dark";

export type ThemeToggleProps = {
  /** Controlled resolved theme (`document.documentElement.dataset.theme`). */
  theme?: ResolvedTheme;
  defaultTheme?: ResolvedTheme;
  onThemeChange?: (theme: ResolvedTheme) => void;
  animation?: ThemeToggleAnimation;
  duration?: string;
  ease?: string;
  className?: string;
  /** Called after the theme class / dataset is applied. */
  onApplied?: (theme: ResolvedTheme) => void;
  labels?: {
    toDark?: string;
    toLight?: string;
    dark?: string;
    light?: string;
  };
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "type" | "children">;

function readDocumentTheme(): ResolvedTheme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

/**
 * Theme Toggle (from apex-ui-kit): sun/moon switch with View Transition reveal.
 * Adapted to CSS modules and `document.documentElement.dataset.theme` used by AppShell / UserMenu.
 */
export function ThemeToggle({
  theme: themeProp,
  defaultTheme,
  onThemeChange,
  animation = "circle",
  duration = "1.5s",
  ease = "ease-in-out",
  className = "",
  onApplied,
  labels,
  ...buttonProps
}: ThemeToggleProps) {
  const uid = useId();
  const btnRef = useRef<HTMLButtonElement>(null);
  const [innerTheme, setInnerTheme] = useState<ResolvedTheme>(() => {
    if (typeof document === "undefined") return defaultTheme ?? "dark";
    return defaultTheme ?? readDocumentTheme();
  });

  const theme = themeProp ?? innerTheme;
  const isControlled = themeProp !== undefined;

  useEffect(() => {
    const rawCSS = buildAnimationCSS(animation, { duration, ease });
    const suffix = uid.replace(/[^\w-]/g, "");
    const scopedCSS =
      rawCSS
        .replace(/(?<![-\w])vt-(?=[a-z])/g, `vt-${suffix}-`)
        .replace(/:root\b/g, `html[vt-owner="${uid}"]`)
        .replaceAll("::view-transition-new", `html[vt-owner="${uid}"]::view-transition-new`)
        .replaceAll("::view-transition-old", `html[vt-owner="${uid}"]::view-transition-old`)
        .replaceAll("::view-transition-group", `html[vt-owner="${uid}"]::view-transition-group`) +
      `html[vt-owner="${uid}"] *, html[vt-owner="${uid}"] *::before, html[vt-owner="${uid}"] *::after { transition: none !important; }`;

    let styleEl = document.getElementById(`vt-style-${uid}`);
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = `vt-style-${uid}`;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = scopedCSS;

    return () => {
      styleEl?.remove();
    };
  }, [animation, duration, ease, uid]);

  useEffect(() => {
    onApplied?.(theme);
  }, [theme, onApplied]);

  const applyResolved = (next: ResolvedTheme) => {
    if (!isControlled) setInnerTheme(next);
    onThemeChange?.(next);
  };

  const handleClick = () => {
    const next: ResolvedTheme = theme === "light" ? "dark" : "light";

    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      document.documentElement.style.setProperty("--cx", `${r.left + r.width / 2}px`);
      document.documentElement.style.setProperty("--cy", `${r.top + r.height / 2}px`);
    }

    document.documentElement.setAttribute("vt-owner", uid);

    const run = () => {
      flushSync(() => applyResolved(next));
    };

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (doc.startViewTransition) {
      const vt = doc.startViewTransition(run);
      void vt.finished.finally(() => {
        document.documentElement.removeAttribute("vt-owner");
      });
    } else {
      run();
      document.documentElement.removeAttribute("vt-owner");
    }
  };

  const isLight = theme === "light";
  const toDark = labels?.toDark ?? "Switch to dark mode";
  const toLight = labels?.toLight ?? "Switch to light mode";
  const darkTitle = labels?.dark ?? "Dark";
  const lightTitle = labels?.light ?? "Light";

  return (
    <button
      {...buttonProps}
      ref={btnRef}
      type="button"
      onClick={handleClick}
      className={[styles.button, className].filter(Boolean).join(" ")}
      aria-label={isLight ? toDark : toLight}
      title={isLight ? darkTitle : lightTitle}
      data-theme-toggle=""
      data-theme={theme}
    >
      <Icon
        name={isLight ? "nature-moon" : "nature-sun"}
        className={styles.icon}
        size={18}
        aria-hidden="true"
      />
    </button>
  );
}

export default ThemeToggle;
