import type { CSSProperties, ElementType } from "react";
import { motion, useReducedMotion } from "motion/react";
import styles from "./ShinyText.module.css";

export type ShinyTextProps = {
  text: string;
  as?: ElementType;
  /** Seconds per sweep. */
  speed?: number;
  color?: string;
  shineColor?: string;
  /** Band half-width as percent of the gradient mid (4–16). */
  spread?: number;
  /** Seconds of pause between sweeps. */
  pause?: number;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
};

const MOTION_TAGS = {
  span: motion.span,
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  h4: motion.h4,
  div: motion.div,
  strong: motion.strong,
  em: motion.em,
  b: motion.b,
} as const;

/**
 * Shiny Text (ApexUI): a bright band sweeps across the text on a loop.
 * CSS Module + motion (no Tailwind).
 */
export function ShinyText({
  text,
  as = "span",
  speed = 2.8,
  color,
  shineColor,
  spread = 10,
  pause = 0.6,
  disabled = false,
  className = "",
  style,
  "aria-label": ariaLabel,
}: ShinyTextProps) {
  const reduced = useReducedMotion();
  const still = disabled || !!reduced;
  const band = Math.min(16, Math.max(4, spread));
  const tagKey = typeof as === "string" ? as : "span";
  const Tag = MOTION_TAGS[tagKey as keyof typeof MOTION_TAGS] ?? motion.span;

  const mergedStyle = {
    ...style,
    backgroundImage: `linear-gradient(100deg, var(--shiny-color) ${50 - band}%, var(--shiny-shine) 50%, var(--shiny-color) ${50 + band}%)`,
    backgroundSize: "300% 100%",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "100% 0",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    ["--shiny-color" as string]: color ?? "currentColor",
    ["--shiny-shine" as string]: shineColor ?? "color-mix(in oklab, white 90%, transparent)",
  } as CSSProperties;

  return (
    <Tag
      key={`${speed}-${pause}-${still}`}
      className={[styles.shiny, still ? styles.still : "", className].filter(Boolean).join(" ")}
      style={mergedStyle}
      animate={still ? { backgroundPosition: "100% 0" } : { backgroundPosition: ["100% 0", "0% 0"] }}
      transition={
        still
          ? undefined
          : { duration: speed, ease: "linear", repeat: Infinity, repeatDelay: pause }
      }
      aria-label={ariaLabel ?? text}
    >
      {text}
    </Tag>
  );
}

export default ShinyText;
