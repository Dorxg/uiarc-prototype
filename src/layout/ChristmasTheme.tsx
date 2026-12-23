import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./ChristmasTheme.module.css";

const STORAGE_KEY = "uiarc-christmas-theme";

function readInitial(): boolean {
  if (typeof window === "undefined") return false;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === null ? true : saved === "1";
}

function syncDocument(active: boolean) {
  if (typeof document === "undefined") return;
  if (active) {
    document.documentElement.dataset.festive = "christmas";
  } else {
    delete document.documentElement.dataset.festive;
  }
}

export function useChristmasTheme() {
  const [active, setActive] = useState<boolean>(() => {
    const initial = readInitial();
    syncDocument(initial);
    return initial;
  });

  useEffect(() => {
    syncDocument(active);
  }, [active]);

  const toggle = useCallback(() => {
    setActive((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      syncDocument(next);
      return next;
    });
  }, []);

  return { christmas: active, toggleChristmas: toggle };
}

function SnowflakeIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07" />
      <path d="m9 4 3 2.5L15 4M9 20l3-2.5L15 20M4 9l2.5 3L4 15M20 9l-2.5 3L20 15" />
    </svg>
  );
}

export function ChristmasToggle({
  active,
  onToggle,
  locale,
  compact = false,
}: {
  active: boolean;
  onToggle: () => void;
  locale: string;
  compact?: boolean;
}) {
  const zh = locale.startsWith("zh");
  const title = active
    ? zh
      ? "关闭圣诞主题"
      : "Turn off Christmas theme"
    : zh
      ? "开启圣诞主题"
      : "Turn on Christmas theme";
  return (
    <button
      type="button"
      className={`${styles.toggle} ${active ? styles.toggleActive : ""}`}
      aria-pressed={active}
      aria-label={title}
      title={title}
      onClick={onToggle}
    >
      <span className={styles.toggleIcon}>
        <SnowflakeIcon size={14} />
      </span>
      {!compact ? <span className={styles.toggleLabel}>{zh ? "圣诞" : "Xmas"}</span> : null}
    </button>
  );
}

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  alpha: number;
};

/** Subtle multi-depth snowfall and winter ambient glow; pointer-events: none. */
export function ChristmasAtmosphere({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    const flakes: Flake[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      flakes.length = 0;
      const count = Math.min(44, Math.max(22, Math.round(width / 38)));
      for (let i = 0; i < count; i++) {
        const depth = Math.random();
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.9 + depth * 2.1,
          vy: 0.22 + depth * 0.55,
          vx: (Math.random() - 0.5) * 0.18,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.16 + depth * 0.36,
        });
      }
    };

    resize();
    seed();
    window.addEventListener("resize", resize);

    let tick = 0;
    const draw = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.dataset.theme === "light";
      const rgb = isLight ? "148, 168, 194" : "255, 250, 240";

      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(tick + f.phase) * 0.24;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x < -8) f.x = width + 8;
        if (f.x > width + 8) f.x = -8;

        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.1);
        g.addColorStop(0, `rgba(${rgb}, ${f.alpha})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className={styles.atmosphere} aria-hidden="true">
      <div className={styles.canopyGlow} />
      <div className={styles.garlandLine} />
      <canvas ref={canvasRef} className={styles.snowCanvas} />
    </div>
  );
}
