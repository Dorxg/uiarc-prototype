import { useEffect, useState, useSyncExternalStore, type ComponentProps } from "react";
import { GlassCard, GlassLens, type GlassOptics } from "@/components/liquid-glass";

const PANEL_GLASS: GlassOptics = { saturation: 1.35, refraction: 1.3, light: 0.5, fresnel: 0.8, borderAlpha: 0.34 };

/** Follows the 420ms colour fade in HomePage.module.css; the last redraw lands after it has settled. */
const REDRAW_AT = [120, 240, 360, 480];

/**
 * The create panel's glass. It only samples the page again when its optics object changes, so while
 * the light behind it fades to another kind's colour it is handed a fresh object a few times.
 */
export function KindGlassPanel({ kind, ...props }: { kind: string } & Omit<ComponentProps<typeof GlassCard>, "optics">) {
  const [optics, setOptics] = useState(PANEL_GLASS);
  useEffect(() => {
    const timers = REDRAW_AT.map((delay) => window.setTimeout(() => setOptics({ ...PANEL_GLASS }), delay));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [kind]);
  return <GlassCard {...props} optics={optics} />;
}

/** Reports the theme only once the labels have faded to its ink, so the lens reads the settled colour. */
let settledTheme = document.documentElement.dataset.theme ?? "";

function subscribeTheme(listener: () => void) {
  let timer = 0;
  const observer = new MutationObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      settledTheme = document.documentElement.dataset.theme ?? "";
      listener();
    }, 320);
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => {
    window.clearTimeout(timer);
    observer.disconnect();
  };
}

/** GlassLens keeps the label colour it read at mount, so it is remounted when the theme changes. */
export function KindLens({ value }: { value: string }) {
  const theme = useSyncExternalStore(subscribeTheme, () => settledTheme);
  return <GlassLens key={theme} value={value} />;
}
