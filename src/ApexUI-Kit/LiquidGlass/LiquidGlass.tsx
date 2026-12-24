import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useReducedMotion } from "motion/react";
import {
  Color,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  Vector4,
  WebGLRenderer,
} from "three";
import styles from "./LiquidGlass.module.css";

/*
 * Liquid Glass (ApexUI): iOS-style WebGL glass panels.
 * Adapted to CSS modules; performance-minded for home create panel use
 * (lower DPR, pause off-screen, reduced-motion → CSS blur fallback).
 */

const VERT = `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uDpr;
uniform sampler2D uTex; uniform float uHasTex; uniform vec2 uCover;
uniform vec4 uBox[4]; uniform float uRad[4]; uniform float uCount;
uniform float uRefract; uniform float uFrost; uniform float uChroma; uniform vec3 uTint; uniform float uTintAmt; uniform float uMerge;
uniform vec2 uLight; uniform float uVibrancy;
uniform vec2 uHover; uniform float uHoverAmt;
uniform float uTilt; uniform float uTiltZoom;
uniform float uFlutes;

vec2 rot2(vec2 v, float a){ float c = cos(a); float s = sin(a); return vec2(v.x * c - v.y * s, v.x * s + v.y * c); }
float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }

float scene(vec2 p){
  float d = 1e5;
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uCount) break;
    float s = sdBox(p - uBox[i].xy, uBox[i].zw, uRad[i]);
    d = smin(d, s, max(uMerge, 0.001));
  }
  return d;
}

float nearestSize(vec2 p){
  float best = 1e5; float size = 30.0;
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uCount) break;
    float s = sdBox(p - uBox[i].xy, uBox[i].zw, uRad[i]);
    if (s < best) { best = s; size = min(uBox[i].z, uBox[i].w); }
  }
  return size;
}

vec3 wallpaper(vec2 uv){
  /* Clearer plate — darker base, lighter blooms so glass reads transparent. */
  float t = uTime * 0.018;
  vec2 asp = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  vec2 a = vec2(0.22 + 0.04 * sin(t), 0.35 + 0.05 * cos(t * 0.9));
  vec2 b = vec2(0.78 + 0.03 * cos(t * 0.8), 0.55 + 0.04 * sin(t * 1.1));
  vec3 col = vec3(0.07, 0.08, 0.1);
  col = mix(col, vec3(0.14, 0.17, 0.22), uv.y * 0.4);
  col += vec3(0.14, 0.22, 0.3) * exp(-length((uv - a) * asp) * 2.2) * 0.22;
  col += vec3(0.12, 0.18, 0.28) * exp(-length((uv - b) * asp) * 1.9) * 0.18;
  float sheen = smoothstep(0.15, 0.85, uv.x * 0.55 + uv.y * 0.45);
  col += vec3(0.03, 0.035, 0.045) * sheen;
  return col;
}

vec3 bg(vec2 px){
  vec2 ctr = uRes * 0.5;
  vec2 q = ctr + rot2(px - ctr, uTilt) / max(uTiltZoom, 0.001);
  vec2 uv = q / uRes;
  if (uHasTex > 0.5) return texture2D(uTex, (uv - 0.5) * uCover + 0.5).rgb;
  return wallpaper(uv);
}

void main(){
  vec2 p = gl_FragCoord.xy;
  float d = scene(p);
  vec3 base = bg(p);
  float sd = scene(p + vec2(0.0, 6.0 * uDpr));
  float sd2 = scene(p + vec2(0.0, 18.0 * uDpr));
  float outside = step(0.0, d);
  vec3 col = base * (1.0 - outside * (0.18 * exp(-max(sd, 0.0) / (8.0 * uDpr)) + 0.14 * exp(-max(sd2, 0.0) / (34.0 * uDpr))));

  if (d < 1.5 * uDpr) {
    vec2 e = vec2(1.0, 0.0);
    vec2 n = normalize(vec2(scene(p + e.xy) - scene(p - e.xy), scene(p + e.yx) - scene(p - e.yx)) + 1e-6);
    float bevel = clamp(nearestSize(p) * 0.55, 10.0 * uDpr, 34.0 * uDpr);
    float depth = clamp(-d / bevel, 0.0, 1.0);
    float x = 1.0 - depth;
    float h = sqrt(max(1.0 - x * x, 0.0));
    float slope = x / max(h, 0.08);
    vec2 off = n * min(slope, 6.0) * uRefract * bevel * 0.32;
    float fluteEdge = 0.0;
    if (uFlutes > 0.5) {
      float ribW = max(uRes.x / uFlutes, 4.0);
      float cell = fract(p.x / ribW) * 2.0 - 1.0;
      float cyl = cell / max(sqrt(max(1.0 - cell * cell * 0.85, 0.08)), 0.15);
      off.x += cyl * uRefract * ribW * 0.24;
      fluteEdge = smoothstep(0.76, 1.0, abs(cell));
    }
    float hRad = max(min(uRes.x, uRes.y) * 0.42, 1.0);
    vec2 hVec = (p - uHover) / hRad;
    float hDiff = uHoverAmt * exp(-dot(hVec, hVec) * 1.45);
    off += hVec * hDiff * 16.0 * uDpr;
    vec3 g = vec3(0.0);
    float f = (uFrost * 4.0 + hDiff * 28.0) * uDpr;
    for (int i = 0; i < 7; i++) {
      float a = float(i) * 2.399;
      vec2 o = f > 0.0 ? vec2(cos(a), sin(a)) * f * sqrt(float(i) / 7.0) : vec2(0.0);
      vec2 q = p + off + o;
      vec2 ch = n * x * x * uChroma * 2.2 * uDpr + hVec * hDiff * 6.0 * uDpr;
      g += vec3(bg(q + ch).r, bg(q).g, bg(q - ch).b);
    }
    g /= 7.0;
    float luma = dot(g, vec3(0.299, 0.587, 0.114));
    g = mix(vec3(luma), g, 1.0 + 0.3 * uVibrancy + hDiff * 0.35) * (1.0 + 0.06 * uVibrancy + hDiff * 0.28) + (0.015 * uVibrancy + hDiff * 0.045);
    g = mix(g, uTint, uTintAmt);
    vec2 L = normalize(uLight);
    float facing = max(dot(n, L), 0.0);
    float away = max(dot(n, -L), 0.0);
    g = mix(g, vec3(1.0), pow(x, 3.0) * 0.16);
    float line = smoothstep(1.6 * uDpr, 0.0, abs(d + 0.9 * uDpr));
    g += line * (0.65 * pow(facing, 1.5) + 0.28 * pow(away, 2.0) + 0.05);
    g += smoothstep(0.55, 1.0, x) * pow(facing, 3.0) * 0.18;
    g += fluteEdge * 0.09 * (1.0 - hDiff * 0.65);
    g *= 1.0 - smoothstep(0.6, 1.0, x) * pow(away, 1.5) * 0.16;
    float mask = smoothstep(0.75 * uDpr, -0.75 * uDpr, d);
    col = mix(col, g, mask);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export type LiquidGlassItem = {
  id?: string;
  x: number;
  y: number;
  offset?: number;
  width: number;
  maxWidth?: number;
  height: number;
  radius: number;
  content?: ReactNode;
};

export type LiquidGlassProps = {
  items?: LiquidGlassItem[];
  children?: ReactNode;
  image?: string;
  refraction?: number;
  frost?: number;
  chroma?: number;
  vibrancy?: number;
  tint?: string;
  tintAmount?: number;
  merge?: number;
  draggable?: boolean;
  height?: string | number;
  className?: string;
  style?: CSSProperties;
  /** Cap device pixel ratio (default 1.5) for homepage thrift. */
  maxDpr?: number;
  /** Keeps the drawn frame readable, so liquid-glass surfaces in front can sample this canvas. Costs a copy per frame. */
  readable?: boolean;
  /** Soft optical diffusion halo following the pointer across the backdrop. */
  hoverDiffuse?: boolean;
  /** Rotates the background texture clockwise by this many degrees while keeping the glass ribs upright. */
  tilt?: number;
  /** Number of periodic vertical fluted-glass ribs across the width (0 = disabled). */
  flutes?: number;
};

const FILL_ITEM: LiquidGlassItem = {
  id: "fill",
  x: 0.5,
  y: 0.5,
  width: 1,
  height: 1,
  radius: 20,
};

export function LiquidGlass({
  items,
  children,
  image,
  refraction = 0.9,
  frost = 0.22,
  chroma = 0.85,
  vibrancy = 0.85,
  tint = "#ffffff",
  tintAmount = 0.05,
  merge = 14,
  draggable = false,
  height = "100%",
  className = "",
  style,
  maxDpr = 1.5,
  readable = false,
  hoverDiffuse = false,
  tilt = 0,
  flutes = 0,
}: LiquidGlassProps) {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const live = useRef({ refraction, frost, chroma, vibrancy, tint, tintAmount, merge, draggable });
  live.current = { refraction, frost, chroma, vibrancy, tint, tintAmount, merge, draggable };

  const list = (items?.length ? items : [FILL_ITEM]).slice(0, 4);

  useEffect(() => {
    if (reduce) return;
    const el = wrap.current;
    if (!el) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: readable });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    renderer.setPixelRatio(dpr);
    Object.assign(renderer.domElement.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      display: "block",
      pointerEvents: "none",
    });
    el.prepend(renderer.domElement);

    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const u = {
      uRes: { value: new Vector2(1, 1) },
      uTime: { value: 0 },
      uDpr: { value: dpr },
      uTex: { value: null as ReturnType<TextureLoader["load"]> | null },
      uHasTex: { value: 0 },
      uCover: { value: new Vector2(1, 1) },
      uBox: { value: Array.from({ length: 4 }, () => new Vector4()) },
      uRad: { value: [0, 0, 0, 0] },
      uCount: { value: 0 },
      uRefract: { value: 1 },
      uFrost: { value: 0.2 },
      uLight: { value: new Vector2(-0.55, 0.75) },
      uVibrancy: { value: 1 },
      uChroma: { value: 1 },
      uTint: { value: new Color(1, 1, 1) },
      uTintAmt: { value: 0.05 },
      uMerge: { value: 14 },
      uHover: { value: new Vector2(0, 0) },
      uHoverAmt: { value: 0 },
      uTilt: { value: (tilt * Math.PI) / 180 },
      uTiltZoom: {
        value:
          Math.abs(Math.cos((tilt * Math.PI) / 180)) +
          Math.abs(Math.sin((tilt * Math.PI) / 180)),
      },
      uFlutes: { value: flutes },
    };
    const material = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: u,
      depthTest: false,
      depthWrite: false,
    });
    const geometry = new PlaneGeometry(2, 2);
    scene.add(new Mesh(geometry, material));

    const view = { w: 1, h: 1, imgAspect: 1 };
    const st = list.map((it) => ({
      it,
      tx: 0,
      ty: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      press: 0,
      moved: false,
      placed: false,
    }));
    let raf = 0;
    let last = 0;
    let time = 0;
    let visible = true;
    let drag: { i: number; dx: number; dy: number } | null = null;
    const light = { x: -0.55, y: 0.75, on: false };
    const hover = { tx: 0, ty: 0, x: 0, y: 0, amt: 0, active: false, init: false };

    const scaleFor = () => Math.min(1, (view.w - 24) / 360);
    const place = () => {
      const s = scaleFor();
      st.forEach((p) => {
        if (p.moved && p.placed) return;
        p.tx = view.w * p.it.x + (p.it.offset ?? 0) * s;
        p.ty = view.h * p.it.y;
        if (!p.placed) {
          p.x = p.tx;
          p.y = p.ty;
          p.placed = true;
        }
      });
    };
    const cover = () => {
      const a = view.w / view.h;
      const ia = view.imgAspect;
      u.uCover.value.set(ia > a ? a / ia : 1, ia > a ? 1 : ia / a);
    };

    if (image) {
      new TextureLoader().setCrossOrigin("anonymous").load(image, (t) => {
        u.uTex.value = t;
        u.uHasTex.value = 1;
        view.imgAspect = t.image.width / t.image.height;
        cover();
        start();
      });
    }

    const fit = () => {
      const { width, height: hh } = el.getBoundingClientRect();
      if (!width || !hh) return;
      view.w = width;
      view.h = hh;
      renderer.setSize(width, hh, false);
      u.uRes.value.set(width * dpr, hh * dpr);
      cover();
      place();
      start();
    };

    const frame = (now: number) => {
      raf = 0;
      const o = live.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      time += dt;
      const s = scaleFor();
      let busy = !u.uHasTex.value;
      st.forEach((p, i) => {
        const k = 240;
        const c = 2 * Math.sqrt(k) * 0.65;
        p.vx += (k * (p.tx - p.x) - c * p.vx) * dt;
        p.vy += (k * (p.ty - p.y) - c * p.vy) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.press += ((drag?.i === i ? 1 : 0) - p.press) * (1 - Math.exp(-dt / 0.08));
        const speed = Math.hypot(p.vx, p.vy);
        if (
          speed > 0.5 ||
          Math.abs(p.tx - p.x) > 0.2 ||
          Math.abs(p.ty - p.y) > 0.2 ||
          Math.abs(p.press - (drag?.i === i ? 1 : 0)) > 0.01
        ) {
          busy = true;
        }
        const sx = 1 + Math.min(0.12, Math.abs(p.vx) / 4500) - Math.min(0.08, Math.abs(p.vy) / 6500);
        const sy = 1 + Math.min(0.12, Math.abs(p.vy) / 4500) - Math.min(0.08, Math.abs(p.vx) / 6500);
        const grow = 1 + p.press * 0.04;
        const baseW = Math.min(
          p.it.width <= 1 ? p.it.width * view.w : p.it.width * s,
          p.it.maxWidth ?? Infinity,
        );
        // Height: ≤1 = fraction of container; else px (scaled).
        const baseH = p.it.height <= 1 ? p.it.height * view.h : p.it.height * s;
        const hw = (baseW * sx * grow) / 2;
        const hh = (baseH * sy * grow) / 2;
        u.uBox.value[i].set(p.x * dpr, (view.h - p.y) * dpr, hw * dpr, hh * dpr);
        u.uRad.value[i] = Math.min(p.it.radius * s * grow, hw, hh) * dpr;
        const node = panels.current[i];
        if (node) {
          node.style.width = `${hw * 2}px`;
          node.style.height = `${hh * 2}px`;
          node.style.transform = `translate3d(${(p.x - hw).toFixed(2)}px, ${(p.y - hh).toFixed(2)}px, 0)`;
        }
      });
      u.uCount.value = st.length;
      const lv = u.uLight.value;
      // Always show lit rim: idle sweep when pointer is idle; follow pointer when active.
      const lx = light.on ? light.x : Math.cos(time * 0.7) * 0.75;
      const ly = light.on ? light.y : 0.35 + Math.sin(time * 0.55) * 0.55;
      lv.set(
        lv.x + (lx - lv.x) * (1 - Math.exp(-dt / 0.28)),
        lv.y + (ly - lv.y) * (1 - Math.exp(-dt / 0.28)),
      );
      busy = true; // keep frame loop for ambient rim light
      u.uVibrancy.value = o.vibrancy;
      u.uTime.value = time;
      u.uRefract.value = o.refraction;
      u.uFrost.value = o.frost;
      u.uChroma.value = o.chroma;
      u.uTint.value.set(o.tint);
      u.uTintAmt.value = o.tintAmount;
      u.uMerge.value = o.merge * dpr;
      if (hoverDiffuse) {
        const kPos = 1 - Math.exp(-dt / 0.14);
        const kAmt = 1 - Math.exp(-dt / (hover.active ? 0.18 : 0.32));
        hover.x += (hover.tx - hover.x) * kPos;
        hover.y += (hover.ty - hover.y) * kPos;
        hover.amt += ((hover.active ? 1 : 0) - hover.amt) * kAmt;
        u.uHover.value.set(hover.x * dpr, (view.h - hover.y) * dpr);
        u.uHoverAmt.value = hover.amt;
      } else {
        u.uHoverAmt.value = 0;
      }
      renderer.render(scene, camera);
      if (visible && busy) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    function start() {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    }

    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const onDown = (e: PointerEvent) => {
      if (!live.current.draggable) return;
      const node = (e.target as HTMLElement).closest("[data-glass]");
      if (!node) return;
      e.preventDefault();
      const i = Number((node as HTMLElement).dataset.glass);
      const [x, y] = local(e);
      drag = { i, dx: st[i].tx - x, dy: st[i].ty - y };
      el.setPointerCapture(e.pointerId);
      start();
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e);
      const lx = x - view.w / 2;
      const ly = view.h / 2 - y;
      const len = Math.hypot(lx, ly) || 1;
      light.x = lx / len;
      light.y = ly / len;
      light.on = true;
      start();
      if (!drag) return;
      const p = st[drag.i];
      p.tx = Math.max(0, Math.min(view.w, x + drag.dx));
      p.ty = Math.max(0, Math.min(view.h, y + drag.dy));
      p.moved = true;
      start();
    };
    const onUp = () => {
      drag = null;
      start();
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);

    const onWinMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const inside = x >= 0 && x <= r.width && y >= 0 && y <= r.height;
      hover.active = inside;
      if (inside) {
        hover.tx = x;
        hover.ty = y;
        if (!hover.init) {
          hover.x = x;
          hover.y = y;
          hover.init = true;
        }
        start();
      }
    };
    const onWinLeave = () => {
      hover.active = false;
    };
    if (hoverDiffuse) {
      window.addEventListener("pointermove", onWinMove, { passive: true });
      document.addEventListener("pointerleave", onWinLeave);
    }
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible) start();
    });
    io.observe(el);
    fit();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      if (hoverDiffuse) {
        window.removeEventListener("pointermove", onWinMove);
        document.removeEventListener("pointerleave", onWinLeave);
      }
      u.uTex.value?.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image, list.length, reduce, maxDpr, readable, hoverDiffuse, tilt, flutes]);

  const heightStyle: CSSProperties = {
    height: typeof height === "number" ? `${height}px` : height,
    ...style,
  };

  if (reduce) {
    return (
      <div
        className={[styles.wrap, className].filter(Boolean).join(" ")}
        style={heightStyle}
        data-draggable="false"
      >
        <div className={styles.fallback} aria-hidden="true" />
        {children ? <div className={styles.children}>{children}</div> : null}
        {list.map((it, i) =>
          it.content ? (
            <div
              key={it.id ?? i}
              className={styles.panel}
              style={{
                position: "relative",
                inset: "auto",
                width: "100%",
                height: "100%",
                display: "grid",
                placeItems: "center",
                borderRadius: it.radius,
              }}
            >
              {it.content}
            </div>
          ) : null,
        )}
      </div>
    );
  }

  return (
    <div
      ref={wrap}
      className={[styles.wrap, className].filter(Boolean).join(" ")}
      style={heightStyle}
      data-draggable={draggable ? "true" : "false"}
    >
      {children ? <div className={styles.children}>{children}</div> : null}
      {list.map((it, i) => (
        <div
          key={it.id ?? i}
          ref={(node) => {
            panels.current[i] = node;
          }}
          data-glass={i}
          className={styles.panel}
          style={{ borderRadius: it.radius }}
        >
          {it.content}
        </div>
      ))}
    </div>
  );
}

export default LiquidGlass;
