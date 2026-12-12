/**
 * Folder component — adapted from Rare UI (https://www.rareui.com/components/foldercomponent)
 * Source: https://github.com/swamimalode07/rare-ui
 * Credit: Rare UI · rareui.com
 *
 * Product glass mock (banner.pj): charcoal body → soft paper fan → milky frosted flap
 * with a bright center wash, soft paper shapes through the frost, and a fine white rim.
 */
"use client";

import React, { useEffect, useId, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

function useDocumentTheme(): "dark" | "light" {
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    typeof document !== "undefined" && document.documentElement.dataset.theme === "light"
      ? "light"
      : "dark",
  );

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.dataset.theme === "light" ? "light" : "dark");
    read();
    const obs = new MutationObserver(read);
    obs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  return theme;
}

export type FolderItem = {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
};

/** Trailing sheet when a folder has more files than the fan can show. */
type FolderOverflow = { more: number };
type FolderSheet = FolderItem | FolderOverflow;

function isOverflowSheet(sheet: FolderSheet): sheet is FolderOverflow {
  return "more" in sheet;
}

const PAPER = {
  cardFill: "#E9E9ED",
  cardStroke: "#E4E4E8",
  cardLineFill: "#D2D2D6",
  cardInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0",
} as const;

const themes = {
  black: {
    backFill: "#16171c",
    backInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.37 0",
    backInsetShadow: [
      "0 18px 40px rgba(0,0,0,0.5)",
      "0 0 0 1px rgba(255,255,255,0.08)",
      "inset 0 1px 0 rgba(255,255,255,0.18)",
      "inset 0 0 12px 2px rgba(255,255,255,0.06)",
    ].join(", "),
    flapFill: "rgba(210,216,228,0.22)",
    flapStroke: "rgba(255,255,255,0.58)",
    ...PAPER,
  },
  white: {
    backFill: "#ffffff",
    backInsetColor: "0 0 0 0 0.7 0 0 0 0 0.7 0 0 0 0 0.7 0 0 0 0.25 0",
    backInsetShadow: "inset 0 0 10px 2px rgba(178,178,178,0.28), inset 0 1px 0 rgba(255,255,255,0.55)",
    flapFill: "rgba(255,255,255,0.72)",
    flapStroke: "#d4d4d4",
    cardFill: "#262626",
    cardStroke: "#404040",
    cardLineFill: "#737373",
    cardInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.15 0",
  },
} as const;

/**
 * Product glass mock: near-neutral charcoal body + milky frosted flap.
 * Accent only tints the back panel a hair so folder colour still registers.
 */
function themeFromAccent(mode: "dark" | "light"): Theme {
  if (mode === "light") {
    return {
      backFill: "color-mix(in oklab, var(--folder-accent, var(--accent)) 10%, #e9e9ec 90%)",
      backInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.22 0",
      backInsetShadow: [
        "0 16px 36px rgba(15,18,28,0.14)",
        "inset 0 1px 0 rgba(255,255,255,0.8)",
        "inset 0 0 12px 2px rgba(255,255,255,0.4)",
      ].join(", "),
      flapFill: "rgba(255,255,255,0.48)",
      flapStroke: "rgba(255,255,255,0.92)",
      ...PAPER,
    };
  }

  return {
    backFill: "color-mix(in oklab, #16171c 97%, var(--folder-accent, var(--accent)) 3%)",
    backInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.22 0",
    backInsetShadow: [
      "0 18px 40px rgba(0,0,0,0.52)",
      "0 0 0 1px rgba(255,255,255,0.08)",
      "inset 0 1px 0 rgba(255,255,255,0.18)",
      "inset 0 0 12px 2px rgba(255,255,255,0.05)",
      "inset 0 -12px 22px rgba(0,0,0,0.34)",
    ].join(", "),
    /* Cool milky wash — keep flap grayscale; do not tint with accent. */
    flapFill: "rgba(168,176,190,0.14)",
    flapStroke: "rgba(255,255,255,0.62)",
    ...PAPER,
  };
}

const sizeScales = {
  sm: 0.65,
  md: 1,
  lg: 1.35,
} as const;

type Theme = {
  backFill: string;
  backInsetColor: string;
  backInsetShadow: string;
  flapFill: string;
  flapStroke: string;
  cardFill: string;
  cardStroke: string;
  cardLineFill: string;
  cardInsetColor: string;
};

type FolderComponentProps = Omit<React.ComponentProps<"div">, "color" | "onClick"> & {
  /** `accent` follows brand color; black/white are mono. Default: accent. */
  color?: "accent" | "black" | "white";
  /** @deprecated Ignored — folders follow accent / mono theme. */
  hue?: number;
  size?: "sm" | "md" | "lg";
  /** Any CSS color; tints the accent folder (defaults to the brand accent). */
  tint?: string;
  items?: FolderItem[];
  /** Cover image pasted on the flap face (with inset gap). */
  cover?: string;
  /** Sticker on the flap top-left (rides the open / hover tilt). */
  badge?: ReactNode;
  /** Sticker on the flap bottom-right (e.g. file count). */
  foot?: ReactNode;
  /** Called on click (e.g. open project). Hover still fans the cards. */
  onActivate?: () => void;
  disabled?: boolean;
};

const BASE_WIDTH = 321;
const BASE_HEIGHT = 270;

/**
 * Extra room so hover/open fan-out (+ spring overshoot) stays inside the cell.
 * Values are CSS px around the scaled folder; keep lifts below room.top / scale.
 */
const FAN_ROOM: Record<keyof typeof sizeScales, { x: number; top: number; bottom: number }> = {
  sm: { x: 34, top: 42, bottom: 6 },
  md: { x: 100, top: 140, bottom: 12 },
  lg: { x: 140, top: 188, bottom: 16 },
};

const FLAP_PATH =
  "M0 25C0 11.1929 11.1929 0 25 0H136.084C143.044 0 149.689 2.90139 154.42 8.00608L178.08 33.5343C182.811 38.639 189.456 41.5404 196.416 41.5404H296C309.807 41.5404 321 52.7333 321 66.5404V216C321 229.807 309.807 241 296 241H25C11.1929 241 0 229.807 0 216V25Z";

const FLAP_STROKE_PATH =
  "M25 0.5H136.084C142.905 0.5 149.417 3.3431 154.054 8.3457L177.713 33.874C182.539 39.0808 189.317 42.04 196.416 42.04H296C309.531 42.04 320.5 53.0092 320.5 66.54V216C320.5 229.531 309.531 240.5 296 240.5H25C11.469 240.5 0.5 229.531 0.5 216V25C0.5 11.469 11.469 0.5 25 0.5Z";

/** Soft bounce — gentle overshoot, slower settle. */
const SHEET_SPRING = { type: "spring" as const, stiffness: 210, damping: 16, mass: 0.85 };
const FLAP_SPRING = { type: "spring" as const, stiffness: 180, damping: 18, mass: 0.9 };

/**
 * Fan layout for N paper sheets — index 0 is rightmost.
 * Rest pose mirrors the mock: a tight staggered stack peeking above the tab.
 */
function fanPose(index: number, total: number, maxLift: number) {
  const t = total <= 1 ? 0.5 : index / (total - 1);
  const side = Math.min(maxLift * 0.55, 28);
  const hoverLift = maxLift * (0.48 + t * 0.16);
  const openLift = maxLift * (0.7 + t * 0.18);
  return {
    rest: {
      x: side * 0.35 - t * side * 0.85,
      y: -4 - t * 5,
      rotate: 2 - t * 4,
      scale: 1,
    },
    hover: {
      x: side * 0.9 - t * side * 1.85,
      y: -hoverLift,
      rotate: 9 - t * 15,
      scale: 1.03,
    },
    open: {
      x: side * 1.0 - t * side * 2.05,
      y: -openLift,
      rotate: 11 - t * 17,
      scale: 1.05,
    },
  };
}

/** Glass face wash — bright milky center, soft rim, cool mid-gray frost (mock ~L140). */
function glassFaceBackground(mode: "dark" | "light", flapFill: string): string {
  if (mode === "light") {
    return [
      "radial-gradient(118% 92% at 40% 26%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.28) 40%, transparent 72%)",
      "linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 55%, rgba(255,255,255,0.06) 100%)",
      flapFill,
    ].join(", ");
  }

  return [
    /* Soft milky hotspot — bright enough to read as glass, not a white plate. */
    "radial-gradient(108% 86% at 38% 26%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.07) 36%, rgba(255,255,255,0.015) 58%, transparent 74%)",
    /* Diagonal rim sheen from top-left. */
    "linear-gradient(128deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 34%, transparent 66%)",
    /* Cool mid-gray frost veil — target ~L130–140 like banner.pj. */
    "linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(30,32,38,0.28) 32%, rgba(16,18,24,0.4) 64%, rgba(10,12,16,0.48) 100%)",
    flapFill,
  ].join(", ");
}

const FolderComponent = ({
  color = "accent",
  hue: _unusedHue,
  size = "md",
  tint,
  items = [],
  cover,
  badge,
  foot,
  className,
  onActivate,
  disabled,
  ...props
}: FolderComponentProps) => {
  void _unusedHue;
  const documentTheme = useDocumentTheme();
  const theme = color === "accent" ? themeFromAccent(documentTheme) : themes[color];
  const scale = sizeScales[size];
  const room = FAN_ROOM[size];
  const maxLift = (room.top / scale) * 0.85;
  const uid = useId().replace(/:/g, "");
  const [isHovered, setIsHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const darkGlass = documentTheme === "dark";

  /*
   * Fan up to 5 sheets so the rest stack stays readable under frost (mock shows ~3–4).
   * Past that, keep 5 papers + a trailing "+N" sheet.
   */
  const MAX_FILE_SHEETS = 5;
  const overflow = Math.max(0, items.length - MAX_FILE_SHEETS);
  const cards: FolderSheet[] =
    overflow > 0
      ? [...items.slice(0, MAX_FILE_SHEETS), { more: overflow }]
      : items;
  const cardCount = cards.length;

  return (
    <div
      data-slot="folder"
      className={cn("relative w-full h-full flex items-center justify-center", className)}
      {...props}
      style={tint ? ({ ...props.style, "--folder-accent": tint } as React.CSSProperties) : props.style}
    >
      <div
        className="relative cursor-pointer select-none"
        role={onActivate ? "button" : undefined}
        tabIndex={onActivate && !disabled ? 0 : undefined}
        aria-disabled={disabled || undefined}
        style={{
          width: BASE_WIDTH * scale + room.x * 2,
          height: BASE_HEIGHT * scale + room.top + room.bottom,
          touchAction: "manipulation",
          WebkitTapHighlightColor: "transparent",
          opacity: disabled ? 0.72 : 1,
          filter: disabled ? "saturate(0.55)" : undefined,
        }}
        onMouseEnter={() => {
          if (!disabled) setIsHovered(true);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
          setIsOpen(false);
        }}
        onClick={() => {
          if (disabled) return;
          if (onActivate) {
            setIsOpen(true);
            onActivate();
            return;
          }
          setIsOpen((o) => !o);
        }}
        onKeyDown={(event) => {
          if (disabled || !onActivate) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsOpen(true);
            onActivate();
          }
        }}
      >
        <div
          className="absolute left-1/2"
          style={{
            width: BASE_WIDTH,
            height: BASE_HEIGHT,
            top: room.top + (BASE_HEIGHT * scale) / 2,
            transform: `translate(-50%, -50%) scale(${scale})`,
            perspective: 800 * scale,
          }}
        >
          {/* Back panel */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div
              style={{
                width: BASE_WIDTH,
                height: BASE_HEIGHT,
                borderRadius: 25,
                backgroundColor: theme.backFill,
                boxShadow: theme.backInsetShadow,
              }}
            />
          </div>

          {/* Paper stack */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
            {cards.map((sheet, index) => {
              const pose = fanPose(index, cardCount, maxLift);
              const more = isOverflowSheet(sheet) ? sheet.more : 0;
              const state = isOpen ? pose.open : isHovered ? pose.hover : pose.rest;
              return (
                <motion.div
                  key={`${uid}-${index}`}
                  className="absolute"
                  style={{ zIndex: index + 1 }}
                  animate={{
                    x: state.x,
                    y: state.y,
                    rotate: state.rotate,
                    scale: state.scale,
                  }}
                  transition={{
                    ...SHEET_SPRING,
                    delay: isOpen
                      ? (cardCount - 1 - index) * 0.055
                      : isHovered
                        ? (cardCount - 1 - index) * 0.04
                        : (cardCount - 1 - index) * 0.02,
                  }}
                >
                  <Card
                    id={`${uid}-${index}`}
                    theme={theme}
                    item={isOverflowSheet(sheet) ? null : sheet}
                    more={more || undefined}
                  />
                </motion.div>
              );
            })}
          </div>

          {/*
           * Frosted glass flap.
           * One clipped layer owns backdrop-filter + milky washes — never put CSS
           * `filter` on this node (it kills backdrop-filter in Chromium).
           * SVG stroke sits above for a crisp glass rim only.
           */}
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-4"
            style={{
              transformOrigin: "bottom center",
              width: 321,
              height: 241,
            }}
            /* Rest nearly closed so frost covers the stack like banner.pj. */
            animate={{ rotateX: isOpen ? -40 : isHovered ? -26 : -6 }}
            transition={FLAP_SPRING}
          >
            <div
              className="absolute inset-0"
              style={{
                clipPath: `path('${FLAP_PATH}')`,
                WebkitClipPath: `path('${FLAP_PATH}')`,
                backdropFilter: darkGlass ? "blur(12px) saturate(1.04)" : "blur(16px) saturate(1.12)",
                WebkitBackdropFilter: darkGlass ? "blur(12px) saturate(1.04)" : "blur(16px) saturate(1.12)",
                background: glassFaceBackground(documentTheme, theme.flapFill),
                boxShadow: darkGlass
                  ? [
                      "inset 0 1px 0 rgba(255,255,255,0.34)",
                      "inset 1px 0 0 rgba(255,255,255,0.12)",
                      "inset 0 -18px 28px rgba(0,0,0,0.18)",
                    ].join(", ")
                  : [
                      "inset 0 1px 0 rgba(255,255,255,0.7)",
                      "inset 0 -12px 20px rgba(0,0,0,0.04)",
                    ].join(", "),
              }}
            >
              {cover ? (
                <img
                  src={cover}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute object-cover"
                  style={{
                    top: 50,
                    left: 14,
                    width: 293,
                    height: 177,
                    borderRadius: 18,
                    zIndex: 0,
                  }}
                />
              ) : null}

              {badge ? (
                <div className="pointer-events-none absolute" style={{ top: 12, left: 16, maxWidth: 128, zIndex: 2 }}>
                  {badge}
                </div>
              ) : null}
              {foot ? (
                <div className="pointer-events-none absolute" style={{ right: 18, bottom: 18, maxWidth: 140, zIndex: 2 }}>
                  {foot}
                </div>
              ) : null}
            </div>

            {/* Crisp glass rim — stroke only, no fill (fill would mute the frost). */}
            <svg
              className="pointer-events-none absolute inset-0"
              width="321"
              height="241"
              viewBox="0 0 321 241"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d={FLAP_STROKE_PATH}
                stroke={theme.flapStroke}
                strokeOpacity={darkGlass ? 0.95 : 0.8}
                strokeWidth={1.15}
              />
            </svg>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default FolderComponent;

export { FolderComponent as Folder };
export type { FolderComponentProps };

const Card = ({
  theme,
  item,
  more,
}: {
  id: string;
  theme: Theme;
  item: FolderItem | null;
  more?: number;
}) => {
  const darkPaper = !["#f2f2f4", "#e9e9ed", "#f0f0f2", "#f1f1f1"].includes(
    theme.cardFill.toLowerCase(),
  );
  const ink = darkPaper ? "#f5f5f5" : "#1a1a1a";
  const muted = darkPaper ? "rgba(245,245,245,0.62)" : "#737373";
  const rule = darkPaper ? "rgba(245,245,245,0.18)" : "#e5e5e5";

  return (
    <div
      data-slot="folder-card"
      className="relative"
      style={{
        width: 152,
        height: 198,
        filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.32))",
      }}
    >
      <svg
        className="absolute inset-0"
        width="152"
        height="198"
        viewBox="0 0 152 198"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="152" height="198" rx="17" fill={theme.cardFill} />
        <rect x="0.5" y="0.5" width="151" height="197" rx="16.5" stroke={theme.cardStroke} />
      </svg>
      <div className="absolute inset-0 flex flex-col gap-2 p-3.5" style={{ color: ink }}>
        {more != null && more > 0 ? (
          <div className="grid h-full place-items-center gap-1 text-center">
            <span className="text-[28px] font-bold leading-none tracking-tight" style={{ color: ink }}>
              +{more}
            </span>
            <div className="mt-2 grid w-full gap-1.5 px-2">
              <span className="h-1.5 w-full rounded-full" style={{ background: rule }} />
              <span className="mx-auto h-1.5 w-4/5 rounded-full" style={{ background: rule }} />
              <span className="mx-auto h-1.5 w-3/5 rounded-full" style={{ background: rule }} />
            </div>
          </div>
        ) : item ? (
          <>
            <div className="flex min-w-0 items-center gap-2">
              {item.icon ? (
                <span className="inline-flex shrink-0 [&_svg]:size-3.5" style={{ color: muted }}>
                  {item.icon}
                </span>
              ) : null}
              {item.subtitle ? (
                <span className="truncate text-[10px] font-medium" style={{ color: muted }}>
                  {item.subtitle}
                </span>
              ) : null}
            </div>
            <p className="m-0 line-clamp-4 text-[12px] font-semibold leading-snug" style={{ color: ink }}>
              {item.title}
            </p>
            <div className="mt-auto grid gap-1.5">
              <span className="h-1.5 w-full rounded-full" style={{ background: rule }} />
              <span className="h-1.5 w-4/5 rounded-full" style={{ background: rule }} />
              <span className="h-1.5 w-3/5 rounded-full" style={{ background: rule }} />
            </div>
          </>
        ) : (
          <div className="grid h-full place-items-center gap-2">
            <span className="h-2 w-14 rounded-full" style={{ background: rule }} />
            <span className="h-2 w-10 rounded-full" style={{ background: rule }} />
            <span className="h-2 w-12 rounded-full" style={{ background: rule }} />
          </div>
        )}
      </div>
    </div>
  );
};
