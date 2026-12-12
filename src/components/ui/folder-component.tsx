/**
 * Folder component — adapted from Rare UI (https://www.rareui.com/components/foldercomponent)
 * Source: https://github.com/swamimalode07/rare-ui
 * Credit: Rare UI · rareui.com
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
  /* Slightly muted so frosted glass composites near mid-gray like the mock. */
  cardFill: "#E8E8EA",
  cardStroke: "#D6D6D8",
  cardLineFill: "#C4C4C6",
  cardInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0",
} as const;

const themes = {
  black: {
    backFill: "#18191e",
    backInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.37 0",
    backInsetShadow: [
      "0 24px 52px rgba(0,0,0,0.58)",
      "0 0 0 1px rgba(255,255,255,0.07)",
      "inset 0 0 16px 2px rgba(255,255,255,0.1)",
      "inset 0 1px 0 rgba(255,255,255,0.2)",
    ].join(", "),
    flapFill: "#e8ebf2",
    flapFillOpacity: 0.16,
    flapStroke: "rgba(255,255,255,0.48)",
    flapInsetColor: "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.08 0",
    ...PAPER,
  },
  white: {
    backFill: "#ffffff",
    backInsetColor: "0 0 0 0 0.7 0 0 0 0 0.7 0 0 0 0 0.7 0 0 0 0.25 0",
    backInsetShadow: "inset 0 0 10px 2px rgba(178,178,178,0.28), inset 0 1px 0 rgba(255,255,255,0.55)",
    flapFill: "#f5f5f5",
    flapFillOpacity: 0.85,
    flapStroke: "#d4d4d4",
    flapInsetColor: "0 0 0 0 0.6 0 0 0 0 0.6 0 0 0 0 0.6 0 0 0 0.15 0",
    cardFill: "#262626",
    cardStroke: "#404040",
    cardLineFill: "#737373",
    cardInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.15 0",
  },
} as const;

/**
 * Accent folder — match the product glass mock: charcoal body + milky frosted flap.
 * Keep accent influence tiny so the face stays grayscale glass, not a tinted plate.
 */
function themeFromAccent(mode: "dark" | "light"): Theme {
  if (mode === "light") {
    return {
      backFill: "color-mix(in oklab, var(--folder-accent, var(--accent)) 12%, #e6e7eb 88%)",
      backInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.22 0",
      backInsetShadow: [
        "0 18px 40px rgba(15, 18, 28, 0.16)",
        "0 2px 0 rgba(255,255,255,0.7)",
        "inset 0 1px 0 rgba(255,255,255,0.78)",
        "inset 0 0 14px 2px rgba(255,255,255,0.42)",
      ].join(", "),
      flapFill: "#ffffff",
      flapFillOpacity: 0.38,
      flapStroke: "rgba(255,255,255,0.85)",
      flapInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.14 0",
      ...PAPER,
    };
  }

  /* Reference glass composites to ~#8d mid-gray — tone white papers with a cool wash. */
  return {
    backFill: "color-mix(in oklab, #1c1d22 96%, var(--folder-accent, var(--accent)) 4%)",
    backInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.22 0",
    backInsetShadow: [
      "0 24px 52px rgba(0,0,0,0.58)",
      "0 0 0 1px rgba(255,255,255,0.08)",
      "inset 0 1px 0 rgba(255,255,255,0.18)",
      "inset 0 0 16px 2px rgba(255,255,255,0.06)",
      "inset 0 -18px 30px rgba(0,0,0,0.4)",
    ].join(", "),
    flapFill: "#c5c9d4",
    flapFillOpacity: 0.12,
    flapStroke: "rgba(255,255,255,0.4)",
    flapInsetColor: "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.1 0",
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
  flapFillOpacity: number;
  flapStroke: string;
  flapInsetColor: string;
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

/** Soft bounce — gentle overshoot, slower settle. */
const SHEET_SPRING = { type: "spring" as const, stiffness: 210, damping: 16, mass: 0.85 };
const FLAP_SPRING = { type: "spring" as const, stiffness: 180, damping: 18, mass: 0.9 };

/**
 * Fan layout for N paper sheets — index 0 is rightmost.
 * `maxLift` is local-space px (pre-scale); all lifts stay inside that budget
 * so spring overshoot still fits FAN_ROOM.
 */
function fanPose(index: number, total: number, maxLift: number) {
  const t = total <= 1 ? 0.5 : index / (total - 1);
  /* Side spread stays mild on sm so cards don't leave the cell. */
  const side = Math.min(maxLift * 0.75, 42);
  const hoverLift = maxLift * (0.5 + t * 0.18);
  const openLift = maxLift * (0.72 + t * 0.2);
  /* Rest: tight stack peeking above the tab — matches the glass mock. */
  return {
    rest: {
      x: side * 0.45 - t * side * 0.9,
      y: -10 - t * 8,
      rotate: 4 - t * 8,
      scale: 1,
    },
    hover: {
      x: side * 0.9 - t * side * 1.8,
      y: -hoverLift,
      rotate: 10 - t * 16,
      scale: 1.035,
    },
    open: {
      x: side - t * side * 2,
      y: -openLift,
      rotate: 12 - t * 18,
      scale: 1.055,
    },
  };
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
  const theme =
    color === "accent"
      ? themeFromAccent(documentTheme)
      : themes[color];
  const glassSheen =
    documentTheme === "light"
      ? [
          "linear-gradient(125deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.28) 42%, rgba(255,255,255,0.06) 78%, transparent 100%)",
          "linear-gradient(180deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.1) 52%, rgba(255,255,255,0.04) 100%)",
        ].join(", ")
      : [
          /* Soft rim light — charcoal veil below handles mid-gray composite. */
          "linear-gradient(128deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.1) 28%, transparent 60%)",
          "linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 40%, transparent 72%)",
        ].join(", ");
  const scale = sizeScales[size];
  const room = FAN_ROOM[size];
  /* Leave ~15% headroom so spring bounce doesn't leave the safe cell. */
  const maxLift = (room.top / scale) * 0.85;
  const uid = useId().replace(/:/g, "");
  const [isHovered, setIsHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  /*
   * Fan up to 8 file sheets. Past that, keep 8 papers + a trailing "+N" sheet
   * so extreme counts (9+) still read clearly without exploding the fan.
   */
  const MAX_FILE_SHEETS = 8;
  const overflow = Math.max(0, items.length - MAX_FILE_SHEETS);
  const cards: FolderSheet[] =
    overflow > 0
      ? [...items.slice(0, MAX_FILE_SHEETS), { more: overflow }]
      : items;
  const cardCount = cards.length;

  return (
    <div
      data-slot="folder"
      className={cn(
        "relative w-full h-full flex items-center justify-center",
        className,
      )}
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

          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-4"
            style={{
              transformOrigin: "bottom center",
              width: 321,
              height: 241,
              /* No CSS `filter` here — it kills backdrop-filter on the glass face. */
            }}
            /* Rest nearly closed — frosted face covers the stack like the mock. */
            animate={{ rotateX: isOpen ? -40 : isHovered ? -28 : -6 }}
            transition={FLAP_SPRING}
          >
            {/* Frosted glass: blur layer + separate charcoal veil (keeps mock mid-gray). */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: `path('${FLAP_PATH}')`,
                WebkitClipPath: `path('${FLAP_PATH}')`,
                backdropFilter: "blur(18px) saturate(1.02)",
                WebkitBackdropFilter: "blur(18px) saturate(1.02)",
                background: [
                  glassSheen,
                  `color-mix(in oklab, ${theme.flapFill} ${Math.round(theme.flapFillOpacity * 100)}%, transparent)`,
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
              {/* Veil sits above blur so white paper glow composites to ~#8d. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  zIndex: 1,
                  background:
                    "linear-gradient(180deg, rgba(30,32,38,0.18) 0%, rgba(22,24,30,0.34) 48%, rgba(18,20,26,0.4) 100%)",
                  boxShadow: [
                    "inset 0 1px 0 rgba(255,255,255,0.3)",
                    "inset 0 -18px 30px rgba(0,0,0,0.16)",
                  ].join(", "),
                }}
              />
              {badge ? (
                <div
                  className="pointer-events-none absolute"
                  style={{ top: 11, left: 16, maxWidth: 128, zIndex: 2 }}
                >
                  {badge}
                </div>
              ) : null}
              {foot ? (
                <div
                  className="pointer-events-none absolute"
                  style={{ right: 18, bottom: 18, maxWidth: 140, zIndex: 2 }}
                >
                  {foot}
                </div>
              ) : null}
            </div>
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
                d="M25 0.5H136.084C142.905 0.5 149.417 3.3431 154.054 8.3457L177.713 33.874C182.539 39.0808 189.317 42.04 196.416 42.04H296C309.531 42.04 320.5 53.0092 320.5 66.54V216C320.5 229.531 309.531 240.5 296 240.5H25C11.469 240.5 0.5 229.531 0.5 216V25C0.5 11.469 11.469 0.5 25 0.5Z"
                stroke={theme.flapStroke}
                strokeOpacity={documentTheme === "dark" ? 0.88 : 0.75}
                strokeWidth={1.1}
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
  /* White folders use dark paper sheets — flip ink for contrast. */
  const darkPaper = !["#f6f6f7", "#e8e8ea", "#f1f1f1"].includes(theme.cardFill.toLowerCase());
  const ink = darkPaper ? "#f5f5f5" : "#1a1a1a";
  const muted = darkPaper ? "rgba(245,245,245,0.62)" : "#737373";
  const rule = darkPaper ? "rgba(245,245,245,0.18)" : "#e5e5e5";

  return (
    <div
      data-slot="folder-card"
      className="relative"
      style={{
        width: 164,
        height: 214,
        filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.22))",
      }}
    >
      <svg
        className="absolute inset-0"
        width="164"
        height="214"
        viewBox="0 0 164 214"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="163.078" height="213.262" rx="20" fill={theme.cardFill} />
        <rect
          x="0.5"
          y="0.5"
          width="162.078"
          height="212.262"
          rx="19.5"
          stroke={theme.cardStroke}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col gap-2.5 p-4" style={{ color: ink }}>
        {more != null && more > 0 ? (
          <div className="grid h-full place-items-center gap-1 text-center">
            <span className="text-[32px] font-bold leading-none tracking-tight" style={{ color: ink }}>
              +{more}
            </span>
            <div className="mt-3 grid w-full gap-1.5 px-2">
              <span className="h-1.5 w-full rounded-full" style={{ background: rule }} />
              <span className="mx-auto h-1.5 w-4/5 rounded-full" style={{ background: rule }} />
              <span className="mx-auto h-1.5 w-3/5 rounded-full" style={{ background: rule }} />
            </div>
          </div>
        ) : item ? (
          <>
            <div className="flex items-center gap-2 min-w-0">
              {item.icon ? (
                <span className="inline-flex shrink-0 [&_svg]:size-4" style={{ color: muted }}>
                  {item.icon}
                </span>
              ) : null}
              {item.subtitle ? (
                <span className="truncate text-[11px] font-medium" style={{ color: muted }}>
                  {item.subtitle}
                </span>
              ) : null}
            </div>
            <p className="m-0 line-clamp-4 text-[13px] font-semibold leading-snug" style={{ color: ink }}>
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
            <span className="h-2 w-16 rounded-full" style={{ background: rule }} />
            <span className="h-2 w-12 rounded-full" style={{ background: rule }} />
            <span className="h-2 w-14 rounded-full" style={{ background: rule }} />
          </div>
        )}
      </div>
    </div>
  );
};
