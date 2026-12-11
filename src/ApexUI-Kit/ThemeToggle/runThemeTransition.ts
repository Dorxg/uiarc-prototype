import { flushSync } from "react-dom";
import { buildAnimationCSS, type ThemeToggleAnimation } from "./ThemeAnimation";

const OWNER = "theme-switch";

/**
 * Runs `apply` inside a View Transition with the same reveal the ThemeToggle button uses (circle growing from
 * `origin`). Use it when the theme is changed from somewhere other than the toggle, e.g. the account menu.
 * Falls back to calling `apply` directly when View Transitions are missing or motion is reduced.
 */
export function runThemeTransition(
  apply: () => void,
  opts: { origin?: { x: number; y: number } | null; animation?: ThemeToggleAnimation; duration?: string; ease?: string } = {},
) {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply();
    return;
  }

  const { origin, animation = "circle", duration = "1.5s", ease = "ease-in-out" } = opts;
  const root = document.documentElement;
  if (origin) {
    root.style.setProperty("--cx", `${origin.x}px`);
    root.style.setProperty("--cy", `${origin.y}px`);
  } else {
    root.style.setProperty("--cx", "50%");
    root.style.setProperty("--cy", "50%");
  }

  const rawCSS = buildAnimationCSS(animation, { duration, ease });
  const scoped =
    rawCSS
      .replace(/(?<![-\w])vt-(?=[a-z])/g, `vt-${OWNER}-`)
      .replace(/:root\b/g, `html[vt-owner="${OWNER}"]`)
      .replaceAll("::view-transition-new", `html[vt-owner="${OWNER}"]::view-transition-new`)
      .replaceAll("::view-transition-old", `html[vt-owner="${OWNER}"]::view-transition-old`)
      .replaceAll("::view-transition-group", `html[vt-owner="${OWNER}"]::view-transition-group`) +
    `html[vt-owner="${OWNER}"] *, html[vt-owner="${OWNER}"] *::before, html[vt-owner="${OWNER}"] *::after { transition: none !important; }`;

  let style = document.getElementById(`vt-style-${OWNER}`);
  if (!style) {
    style = document.createElement("style");
    style.id = `vt-style-${OWNER}`;
    document.head.appendChild(style);
  }
  style.textContent = scoped;

  root.setAttribute("vt-owner", OWNER);
  const transition = doc.startViewTransition(() => {
    flushSync(apply);
  });
  void transition.finished.finally(() => {
    root.removeAttribute("vt-owner");
  });
}
