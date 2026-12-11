import {
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import styles from "./DotWaveBackground.module.css";

/*
 * Dot Wave Background (from apex-ui-kit): a grid of dots on a canvas with a
 * slow wave of color. Dots near the pointer swell and lean away.
 * Pauses while off screen; still frame for reduced-motion users.
 * Color / strength props lerp for soft kind/theme transitions.
 * Adapted to CSS modules (no Tailwind) so it fills a sized parent.
 */

const hexToRgb = (hex: string): [number, number, number] => {
  let h = String(hex).replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const lerpRgb = (
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const POINTER_RADIUS = 150;
/** Soft chase toward new props — ~280ms at 60fps feel. */
const COLOR_LERP = 0.12;

type DotWaveSettings = {
  dotColor: string;
  colors: [string, string];
  gap: number;
  dotSize: number;
  waveStrength: number;
  speed: number;
  interactive: boolean;
};

export type DotWaveBackgroundProps = {
  children?: ReactNode;
  className?: string;
  containerClassName?: string;
  background?: string;
  dotColor?: string;
  colors?: [string, string];
  gap?: number;
  dotSize?: number;
  waveStrength?: number;
  speed?: number;
  interactive?: boolean;
  fade?: boolean;
  /**
   * Limit the painted field height (CSS length). Omit for full container.
   * Content still flows full height; only the canvas stays short.
   */
  coverHeight?: string | number;
  /** When false, skips pointer swell (use with pointer-events: none backgrounds). */
  listenPointer?: boolean;
};

const INTERACTIVE =
  'a,button,input,textarea,select,label,img,video,svg,iframe,[role="button"],[role="tab"],[role="option"],[role="listbox"],[role="dialog"],[contenteditable="true"]';

function paintsBackground(style: CSSStyleDeclaration) {
  if (style.backgroundImage !== "none" || style.backdropFilter !== "none") return true;
  const color = style.backgroundColor;
  if (!color || color === "transparent" || color === "rgba(0, 0, 0, 0)") return false;
  const alpha = /\/\s*([\d.]+%?)\s*\)/.exec(color) ?? /rgba\([^)]*,\s*([\d.]+)\s*\)/.exec(color);
  if (!alpha) return true;
  const value = alpha[1].endsWith("%") ? parseFloat(alpha[1]) / 100 : parseFloat(alpha[1]);
  return value > 0.02;
}

/** True when `target` (or an ancestor below the container) paints something over the dots. */
function coversBackground(target: EventTarget | null, container: HTMLElement | null, canvas: HTMLElement | null) {
  let el = target instanceof Element ? target : null;
  while (el && el !== container) {
    if (el === canvas) return false;
    if (el.matches(INTERACTIVE)) return true;
    const style = getComputedStyle(el);
    if (paintsBackground(style)) return true;
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return true;
    }
    el = el.parentElement;
  }
  return false;
}

export default function DotWaveBackground({
  children,
  className = "",
  containerClassName = "",
  background = "#09090b",
  dotColor = "#ffffff",
  colors = ["#38bdf8", "#a78bfa"],
  gap = 22,
  dotSize = 1.2,
  waveStrength = 1,
  speed = 1,
  interactive = true,
  fade = true,
  coverHeight,
  listenPointer,
}: DotWaveBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: -9999, y: -9999, active: false, strength: 0 });
  const redraw = useRef(() => {});
  const settings = useRef<DotWaveSettings | null>(null);
  settings.current = { dotColor, colors, gap, dotSize, waveStrength, speed, interactive };

  /** Live paint values — eased toward settings each frame. */
  const paint = useRef({
    base: hexToRgb(dotColor),
    ca: hexToRgb(colors[0]),
    cb: hexToRgb(colors[1] ?? colors[0]),
    gap,
    dotSize,
    waveStrength,
    speed,
    primed: false,
  });

  const trackPointer = listenPointer ?? interactive;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let t = 0;
    let last = performance.now();
    let visible = true;

    const syncPaint = (instant: boolean) => {
      const s = settings.current;
      if (!s) return;
      const k = instant || reduced || !paint.current.primed ? 1 : COLOR_LERP;
      const nextBase = hexToRgb(s.dotColor);
      const nextCa = hexToRgb(s.colors[0]);
      const nextCb = hexToRgb(s.colors[1] ?? s.colors[0]);
      paint.current.base = lerpRgb(paint.current.base, nextBase, k);
      paint.current.ca = lerpRgb(paint.current.ca, nextCa, k);
      paint.current.cb = lerpRgb(paint.current.cb, nextCb, k);
      paint.current.gap = lerp(paint.current.gap, Math.max(8, s.gap), k);
      paint.current.dotSize = lerp(paint.current.dotSize, s.dotSize, k);
      paint.current.waveStrength = lerp(paint.current.waveStrength, s.waveStrength, k);
      paint.current.speed = lerp(paint.current.speed, s.speed, k);
      paint.current.primed = true;
    };

    const draw = () => {
      const s = settings.current;
      if (!s) return;
      syncPaint(false);
      const pnt = paint.current;
      const base = pnt.base;
      const ca = pnt.ca;
      const cb = pnt.cb;
      const p = pointer.current;
      p.strength += ((p.active && s.interactive && !reduced ? 1 : 0) - p.strength) * 0.08;

      ctx.clearRect(0, 0, width, height);
      const g = Math.max(8, pnt.gap);
      const cols = Math.ceil(width / g) + 1;
      const rows = Math.ceil(height / g) + 1;
      const ox = (width - (cols - 1) * g) / 2;
      const oy = (height - (rows - 1) * g) / 2;

      for (let i = 0; i < cols; i++) {
        const x0 = ox + i * g;
        const m = width ? Math.min(1, Math.max(0, x0 / width)) : 0;
        const hr = ca[0] + (cb[0] - ca[0]) * m;
        const hg = ca[1] + (cb[1] - ca[1]) * m;
        const hb = ca[2] + (cb[2] - ca[2]) * m;

        for (let j = 0; j < rows; j++) {
          const y0 = oy + j * g;
          const ripple = Math.hypot(x0 - width / 2, y0 - height / 2);
          const wave =
            0.55 * Math.sin(x0 * 0.009 + y0 * 0.005 - t * 1.3) +
            0.45 * Math.sin(ripple * 0.018 - t * 1.6);
          const lift = Math.min(1, Math.max(0, (wave + 0.3) / 0.95));
          const v = Math.min(1, lift * lift * pnt.waveStrength);

          let x = x0;
          let y = y0;
          let boost = 0;
          if (p.strength > 0.01) {
            const dx = x0 - p.x;
            const dy = y0 - p.y;
            const d = Math.hypot(dx, dy);
            if (d < POINTER_RADIUS) {
              boost = (1 - d / POINTER_RADIUS) ** 2 * p.strength;
              const push = (boost * 9) / (d || 1);
              x += dx * push;
              y += dy * push;
            }
          }

          const k = Math.min(1, v + boost);
          const r = pnt.dotSize * (1 + v * 1.9 + boost * 1.8);
          ctx.fillStyle = `rgba(${Math.round(base[0] + (hr - base[0]) * k)},${Math.round(base[1] + (hg - base[1]) * k)},${Math.round(base[2] + (hb - base[2]) * k)},${0.13 + k * 0.87})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    redraw.current = draw;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt * (paint.current.speed || settings.current?.speed || 1);
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduced || raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      /* Prefer canvas box so coverHeight can stay shorter than the page. */
      const rect = canvas.getBoundingClientRect();
      const fallback = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || fallback.width;
      height = rect.height || fallback.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible) {
        if (reduced) {
          syncPaint(true);
          draw();
        } else start();
      } else stop();
    });
    io.observe(container);
    syncPaint(true);
    resize();
    if (reduced) draw();
    else start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    redraw.current();
  }, [dotColor, colors, gap, dotSize, waveStrength, speed]);

  /*
   * The wave only reacts while the pointer is over the bare background. Anything painted on top of
   * it (cards, panels, text, controls) swallows the pointer, so the dots underneath stay calm.
   */
  const blockedCache = useRef<{ target: EventTarget | null; blocked: boolean }>({ target: null, blocked: false });
  const isCovered = (target: EventTarget | null) => {
    const cache = blockedCache.current;
    if (cache.target === target) return cache.blocked;
    const blocked = coversBackground(target, containerRef.current, canvasRef.current);
    blockedCache.current = { target, blocked };
    return blocked;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (isCovered(e.target)) {
      pointer.current.active = false;
      return;
    }
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointer.current.x = e.clientX - rect.left;
    pointer.current.y = e.clientY - rect.top;
    pointer.current.active = true;
  };
  const onPointerLeave = () => {
    pointer.current.active = false;
  };

  const cover =
    coverHeight == null
      ? undefined
      : typeof coverHeight === "number"
        ? `${coverHeight}px`
        : coverHeight;

  const canvasStyle: CSSProperties = {
    ...(fade
      ? {
          maskImage:
            "radial-gradient(ellipse 88% 72% at 50% 32%, #000 22%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 88% 72% at 50% 32%, #000 22%, transparent 100%)",
        }
      : null),
    ...(cover
      ? ({
          ["--dot-wave-cover" as string]: cover,
        } as CSSProperties)
      : null),
  };

  return (
    <div
      ref={containerRef}
      data-cover={cover ? "true" : undefined}
      onPointerMove={trackPointer ? onPointerMove : undefined}
      onPointerLeave={trackPointer ? onPointerLeave : undefined}
      onPointerCancel={trackPointer ? onPointerLeave : undefined}
      className={[styles.container, containerClassName].filter(Boolean).join(" ")}
      style={{ background }}
      aria-hidden={children ? undefined : true}
    >
      <canvas ref={canvasRef} aria-hidden="true" className={styles.canvas} style={canvasStyle} />
      {children ? (
        <div className={[styles.content, className].filter(Boolean).join(" ")}>{children}</div>
      ) : null}
    </div>
  );
}
