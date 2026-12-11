import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import styles from "./GooeyNav.module.css";

/*
 * Gooey Nav (from apex-ui-kit): the active pill is drawn in WebGL as a
 * metaball. A fragment shader smooth-unions a capsule (the pill) with
 * droplets so they melt into each other. Labels stay crisp HTML; falls
 * back to a CSS pill without WebGL. Adapted to CSS modules (no Tailwind).
 */

export type GooeyNavItem = {
  label: string;
  href?: string;
  icon?: ReactNode;
  /** Optional trailing badge (counts, etc.). */
  badge?: ReactNode;
  /** Optional stable id for consumers (kind / filter / feed tab). */
  id?: string;
};

export type GooeyNavVariant = "bar" | "tabs" | "plain" | "chips";

export type GooeyNavProps = {
  items?: GooeyNavItem[];
  initialActive?: number;
  /** Controlled active index — keeps parent selection logic in charge. */
  activeIndex?: number;
  onChange?: (index: number, item: GooeyNavItem) => void;
  accentColor?: string;
  particleCount?: number;
  /** Smooth-union radius in px — how strongly drops melt into the pill. */
  goo?: number;
  theme?: "dark" | "light";
  className?: string;
  style?: CSSProperties;
  variant?: GooeyNavVariant;
  "aria-label"?: string;
  role?: "navigation" | "tablist" | "toolbar";
};

type Spring = { x: number; v: number };
type Drop = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  k: number;
  life: number;
  max: number;
};
type Measure = { l: number; r: number; t: number; h: number };
type Sim = {
  l: Spring;
  r: Spring;
  t: Spring;
  h: Spring;
  target: Measure;
  activeIndex: number;
  dir: number;
  drops: Drop[];
  dirty: boolean;
  dpr: number;
};

type GLCtx = {
  gl: WebGLRenderingContext;
  uRes: WebGLUniformLocation | null;
  uDpr: WebGLUniformLocation | null;
  uPill: WebGLUniformLocation | null;
  uDrops: WebGLUniformLocation | null;
  uColor: WebGLUniformLocation | null;
  uGoo: WebGLUniformLocation | null;
  uGlow: WebGLUniformLocation | null;
};

const DEFAULT_ITEMS: GooeyNavItem[] = [
  { label: "Home", href: "#" },
  { label: "Components", href: "#" },
  { label: "Templates", href: "#" },
  { label: "Docs", href: "#" },
];

const MAX_DROPS = 14;
const PAD = 22;

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform vec4 uPill;
uniform vec4 uDrops[${MAX_DROPS}];
uniform vec3 uColor;
uniform float uGoo;
uniform float uGlow;

float sdCapsule(vec2 p, vec2 halfSize) {
    float r = min(halfSize.x, halfSize.y);
    vec2 q = abs(p) - halfSize + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
    vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
    vec2 c = uPill.xy + uPill.zw * 0.5;
    float d = sdCapsule(p - c, uPill.zw * 0.5);
    for (int i = 0; i < ${MAX_DROPS}; i++) {
        vec4 dr = uDrops[i];
        if (dr.z > 0.01) d = smin(d, length(p - dr.xy) - dr.z, uGoo);
    }
    float aa = 0.8;
    float body = 1.0 - smoothstep(-aa, aa, d);
    float v = clamp((p.y - uPill.y) / max(uPill.w, 1.0), 0.0, 1.0);
    vec3 col = uColor * (1.08 - 0.18 * v);
    float rim = smoothstep(-3.0, 0.0, d) * body * 0.12;
    col += rim;
    float glow = exp(-max(d, 0.0) / 5.0) * uGlow * (1.0 - body);
    float a = body + glow;
    gl_FragColor = vec4(col * a, a);
}
`;

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function hexToRgb(hex: string): [number, number, number] {
  let h = String(hex).replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h.slice(0, 6), 16);
  if (Number.isNaN(n)) return [0.64, 0.9, 0.21];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

type RGB = [number, number, number];

let probeCtx: CanvasRenderingContext2D | null | undefined;

/**
 * Resolve any CSS colour (oklch(), hex, var(--token), color-mix…) to 0-1 sRGB for the shader.
 * The DOM resolves var() against the live theme; a 1x1 canvas converts whatever space comes back.
 */
function resolveColor(css: string, fallback: RGB = [0.64, 0.9, 0.21]): RGB {
  if (typeof document === "undefined") return fallback;
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none";
  probe.style.color = css;
  document.documentElement.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  if (probeCtx === undefined) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    probeCtx = c.getContext("2d", { willReadFrequently: true });
  }
  if (!probeCtx || !computed) return css.startsWith("#") ? hexToRgb(css) : fallback;
  probeCtx.clearRect(0, 0, 1, 1);
  probeCtx.fillStyle = "#000";
  probeCtx.fillStyle = computed;
  probeCtx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
  if (!a) return fallback;
  return [r / 255, g / 255, b / 255];
}

function contrastInk(rgb: RGB) {
  const lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  return lum > 0.55 ? "oklch(19% 0.01 300)" : "oklch(100% 0 0)";
}

function createGL(canvas: HTMLCanvasElement): GLCtx | null {
  const gl = canvas.getContext("webgl", {
    premultipliedAlpha: true,
    antialias: false,
    alpha: true,
  });
  if (!gl) return null;
  const compile = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  return {
    gl,
    uRes: u("uRes"),
    uDpr: u("uDpr"),
    uPill: u("uPill"),
    uDrops: u("uDrops"),
    uColor: u("uColor"),
    uGoo: u("uGoo"),
    uGlow: u("uGlow"),
  };
}

const step = (s: Spring, target: number, k: number, c: number, dt: number) => {
  const a = k * (target - s.x) - c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
};

function GooeyNav({
  items = DEFAULT_ITEMS,
  initialActive = 0,
  activeIndex,
  onChange,
  accentColor = "var(--accent)",
  particleCount = 8,
  goo = 12,
  theme = "dark",
  className = "",
  style,
  variant = "bar",
  "aria-label": ariaLabel = "Main",
  role = "navigation",
}: GooeyNavProps) {
  const [innerActive, setInnerActive] = useState(initialActive);
  const [fallback, setFallback] = useState(false);
  const [size, setSize] = useState<"lg" | "sm" | "xs">("lg");
  const active =
    activeIndex !== undefined
      ? Math.min(Math.max(0, activeIndex), Math.max(0, items.length - 1))
      : Math.min(Math.max(0, innerActive), Math.max(0, items.length - 1));

  const bar = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fallbackPill = useRef<HTMLSpanElement>(null);
  const links = useRef<Array<HTMLAnchorElement | HTMLButtonElement | null>>([]);
  const sim = useRef<Sim | null>(null);
  const [rgb, setRgb] = useState<RGB>(() => resolveColor(accentColor));
  const color = useRef<RGB>(rgb);
  const gooRef = useRef(goo);
  const glowRef = useRef(theme === "light" ? 0 : 0.22);
  const particleRef = useRef(particleCount);
  const activeInk = contrastInk(rgb);

  // Re-resolve the accent whenever the page switches theme or accent (attributes on <html>).
  useLayoutEffect(() => {
    const apply = () => {
      const next = resolveColor(accentColor);
      color.current = next;
      if (sim.current) sim.current.dirty = true;
      setRgb((prev) =>
        prev[0] === next[0] && prev[1] === next[1] && prev[2] === next[2] ? prev : next,
      );
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-accent", "class", "style"],
    });
    return () => mo.disconnect();
  }, [accentColor, theme]);

  useLayoutEffect(() => {
    const el = bar.current?.parentElement?.parentElement ?? bar.current?.parentElement;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const w = el.clientWidth / rem;
      setSize(w < 22 ? "xs" : w < 34 ? "sm" : "lg");
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    gooRef.current = goo;
    glowRef.current = theme === "light" ? 0 : 0.18;
    particleRef.current = particleCount;
    if (sim.current) sim.current.dirty = true;
  }, [goo, theme, particleCount]);

  const measure = (i: number): Measure | null => {
    const el = links.current[i];
    const b = bar.current;
    if (!el || !b) return null;
    return {
      l: el.offsetLeft + PAD,
      r: el.offsetLeft + el.offsetWidth + PAD,
      t: el.offsetTop + PAD,
      h: el.offsetHeight,
    };
  };

  const snapTo = (i: number, burst: boolean) => {
    const s = sim.current;
    if (!s) return;
    const t = measure(i);
    if (!t) return;
    const prev = s.activeIndex;
    s.dir = i > prev ? 1 : -1;
    s.target = t;
    s.activeIndex = i;
    if (
      !burst ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      s.l.x = t.l;
      s.r.x = t.r;
      s.t.x = t.t;
      s.h.x = t.h;
      s.l.v = s.r.v = s.t.v = s.h.v = 0;
      s.drops = [];
      s.dirty = true;
      return;
    }
    const cx0 = (t.l + t.r) / 2;
    const cy0 = t.t + t.h / 2;
    const count = particleRef.current;
    for (let k = 0; k < count; k++) {
      const a = (Math.PI * 2 * k) / count + (Math.random() - 0.5) * 0.6;
      const sp = 120 + Math.random() * 110;
      const max = 0.75 + Math.random() * 0.3;
      s.drops.push({
        x: cx0,
        y: cy0,
        vx: Math.cos(a) * sp * 1.5,
        vy: Math.sin(a) * sp * 0.55,
        r: 4 + Math.random() * 4,
        k: 55,
        life: max,
        max,
      });
    }
    if (s.drops.length > MAX_DROPS) s.drops.splice(0, s.drops.length - MAX_DROPS);
  };

  useLayoutEffect(() => {
    const cv = canvas.current;
    const barEl = bar.current;
    if (!cv || !barEl) return undefined;
    const ctx = createGL(cv);
    if (!ctx) setFallback(true);
    const m = measure(active) ?? { l: 0, r: 0, t: 0, h: 0 };
    const s: Sim = {
      l: { x: m.l, v: 0 },
      r: { x: m.r, v: 0 },
      t: { x: m.t, v: 0 },
      h: { x: m.h, v: 0 },
      target: m,
      activeIndex: active,
      dir: 1,
      drops: [],
      dirty: true,
      dpr: 1,
    };
    sim.current = s;

    const resize = () => {
      s.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = barEl.offsetWidth + PAD * 2;
      const h = barEl.offsetHeight + PAD * 2;
      cv.width = Math.round(w * s.dpr);
      cv.height = Math.round(h * s.dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      const t = measure(s.activeIndex);
      if (t) {
        s.target = t;
        s.l.x = t.l;
        s.r.x = t.r;
        s.t.x = t.t;
        s.h.x = t.h;
        s.l.v = s.r.v = s.t.v = s.h.v = 0;
      }
      s.dirty = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(barEl);

    // Item widths change when the active tab's icon appears (or fonts load),
    // so re-aim the pill at the live measurement and let the springs settle.
    const itemRo = new ResizeObserver(() => {
      const t = measure(s.activeIndex);
      if (!t) return;
      s.target = t;
      s.dirty = true;
    });
    links.current.forEach((el) => el && itemRo.observe(el));

    const dropData = new Float32Array(MAX_DROPS * 4);
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const T = s.target;
      const lead: [number, number] = [520, 30];
      const trail: [number, number] = [170, 17];
      const [kl, cl] = s.dir > 0 ? trail : lead;
      const [kr, cr] = s.dir > 0 ? lead : trail;
      step(s.l, T.l, kl, cl, dt);
      step(s.r, T.r, kr, cr, dt);
      step(s.t, T.t, 400, 32, dt);
      step(s.h, T.h, 400, 32, dt);

      const w = s.r.x - s.l.x;
      const restW = T.r - T.l || 1;
      const stretch = Math.max(0, w / restW - 1);
      const h = s.h.x * (1 - Math.min(0.32, stretch * 0.35));
      const top = s.t.x + (s.h.x - h) / 2;

      const cx0 = (s.l.x + s.r.x) / 2;
      const cy0 = top + h / 2;
      s.drops = s.drops.filter((d) => (d.life -= dt) > 0);
      for (const d of s.drops) {
        d.vx += ((cx0 - d.x) * d.k - d.vx * 5) * dt;
        d.vy += ((cy0 - d.y) * d.k - d.vy * 5) * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
      }

      const moving =
        s.drops.length > 0 ||
        [s.l, s.r, s.t, s.h].some((q) => Math.abs(q.v) > 0.5) ||
        Math.abs(s.l.x - T.l) > 0.3 ||
        Math.abs(s.r.x - T.r) > 0.3;
      if (moving || s.dirty) {
        s.dirty = false;
        if (ctx) {
          const { gl } = ctx;
          gl.viewport(0, 0, cv.width, cv.height);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform2f(ctx.uRes, cv.width, cv.height);
          gl.uniform1f(ctx.uDpr, s.dpr);
          gl.uniform4f(ctx.uPill, s.l.x, top, Math.max(1, w), Math.max(1, h));
          dropData.fill(0);
          s.drops.slice(0, MAX_DROPS).forEach((d, i) => {
            const life = Math.max(0, d.life / d.max);
            dropData.set([d.x, d.y, d.r * Math.min(1, life * 1.6), 1], i * 4);
          });
          gl.uniform4fv(ctx.uDrops, dropData);
          gl.uniform3fv(ctx.uColor, color.current);
          gl.uniform1f(ctx.uGoo, gooRef.current);
          gl.uniform1f(ctx.uGlow, glowRef.current);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        } else if (fallbackPill.current) {
          Object.assign(fallbackPill.current.style, {
            left: `${s.l.x - PAD}px`,
            top: `${top - PAD}px`,
            width: `${w}px`,
            height: `${h}px`,
          });
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      itemRo.disconnect();
      ctx?.gl.getExtension("WEBGL_lose_context")?.loseContext();
      sim.current = null;
    };
    // Rebuild when item count changes; selections go through sim.current.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, variant]);

  useEffect(() => {
    const s = sim.current;
    if (!s || s.activeIndex === active) return;
    snapTo(active, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const select = (i: number, e?: ReactMouseEvent) => {
    e?.preventDefault();
    if (i === active) return;
    if (activeIndex === undefined) setInnerActive(i);
    snapTo(i, true);
    onChange?.(i, items[i]);
  };

  const onKeyDown = (i: number, e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") {
      return;
    }
    e.preventDefault();
    let next = i;
    if (e.key === "ArrowRight") next = Math.min(items.length - 1, i + 1);
    if (e.key === "ArrowLeft") next = Math.max(0, i - 1);
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = items.length - 1;
    select(next);
    links.current[next]?.focus();
  };

  const itemRole =
    role === "tablist" ? "tab" : role === "toolbar" ? "button" : undefined;

  return (
    <nav
      className={cx(styles.root, className)}
      data-theme={theme}
      data-variant={variant}
      data-size={size}
      aria-label={ariaLabel}
      role={role === "navigation" ? "navigation" : role}
      style={
        {
          "--gn-accent": accentColor,
          "--gn-active-ink": activeInk,
          ...style,
        } as CSSProperties
      }
    >
      <div ref={bar} className={styles.bar}>
        <canvas
          ref={canvas}
          aria-hidden="true"
          className={styles.canvas}
          style={{ left: -PAD, top: -PAD, display: fallback ? "none" : "block" }}
        />
        {fallback ? (
          <span
            ref={fallbackPill}
            aria-hidden="true"
            className={styles.fallback}
            style={{ background: accentColor }}
          />
        ) : null}
        {items.map((item, i) => {
          const selected = i === active;
          const content = (
            <>
              {item.icon ? <span className={styles.icon}>{item.icon}</span> : null}
              <span>{item.label}</span>
              {item.badge ? <span className={styles.badge}>{item.badge}</span> : null}
            </>
          );
          const shared = {
            className: styles.item,
            onClick: (e: ReactMouseEvent) => select(i, e),
            onKeyDown: (e: KeyboardEvent) => onKeyDown(i, e),
            tabIndex: role === "tablist" ? (selected ? 0 : -1) : 0,
          };
          if (item.href) {
            return (
              <a
                key={item.id ?? `${item.label}-${i}`}
                ref={(el) => {
                  links.current[i] = el;
                }}
                href={item.href}
                aria-current={selected ? "page" : undefined}
                role={itemRole}
                aria-selected={role === "tablist" ? selected : undefined}
                {...shared}
              >
                {content}
              </a>
            );
          }
          return (
            <button
              key={item.id ?? `${item.label}-${i}`}
              ref={(el) => {
                links.current[i] = el;
              }}
              type="button"
              role={itemRole}
              aria-selected={role === "tablist" ? selected : undefined}
              aria-pressed={role === "toolbar" ? selected : undefined}
              aria-current={role === "navigation" && selected ? "page" : undefined}
              {...shared}
            >
              {content}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default GooeyNav;
