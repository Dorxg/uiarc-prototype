import { Fragment, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { Icon } from "@/components/Icon";
import { useLocale } from "@/i18n/LocaleProvider";
import styles from "./LoginBannerMotion.module.css";

const THUMB = "/assets/login/thumbs";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

const COPY = {
  zh: {
    episode: "EP 01 · 雨夜重逢",
    board: "画布 · 第一幕",
    image: "图片",
    video: "视频 · 5s",
    shot: "镜头 03",
    generating: "生成中",
    prompt: "提示词",
    promptText: "雨夜街头，红衣男人走向灯光，慢镜头",
    generate: "生成",
    caption: ["雨", "一直", "没有", "停"],
    wordGap: "",
    doc: "雨夜重逢 · 第 1 集",
    sources: ["小说原文.txt", "灵感笔记", "素材.mp4"],
    converting: "改编中",
    script: [
      { kind: "slug", text: "第 1 场  外景  街口  夜" },
      { kind: "action", text: "雨很大。林默站在街口，红色大衣被雨打湿。" },
      { kind: "character", text: "林默" },
      { kind: "dialogue", text: "你说过，会在这里等我。" },
      { kind: "action", text: "车灯扫过湿漉漉的路面。陈夏撑伞走近。" },
      { kind: "character", text: "陈夏" },
      { kind: "dialogue", text: "我回来了。" },
    ],
    library: "资产库",
    tabs: ["全部", "角色", "场景", "道具"],
    assets: ["列车", "剧场", "片场", "周文", "天台"],
    added: "林默",
    addedNote: "已入库",
  },
  en: {
    episode: "EP 01 · Night rain",
    board: "Board · Act one",
    image: "Image",
    video: "Video · 5s",
    shot: "Shot 03",
    generating: "Generating",
    prompt: "Prompt",
    promptText: "Rainy street, a man in a red coat walks into the light, slow-mo",
    generate: "Generate",
    caption: ["The", "rain", "never", "stopped"],
    wordGap: " ",
    doc: "Night rain · Episode 1",
    sources: ["novel.txt", "Notes", "footage.mp4"],
    converting: "Adapting",
    script: [
      { kind: "slug", text: "1. EXT. STREET CORNER — NIGHT" },
      { kind: "action", text: "Heavy rain. Lin stands at the corner, red coat soaked through." },
      { kind: "character", text: "LIN" },
      { kind: "dialogue", text: "You said you would wait for me here." },
      { kind: "action", text: "Headlights sweep the wet road. Chen walks up under an umbrella." },
      { kind: "character", text: "CHEN" },
      { kind: "dialogue", text: "I'm back." },
    ],
    library: "Library",
    tabs: ["All", "Characters", "Scenes", "Props"],
    assets: ["Train", "Theater", "Set", "Wen", "Rooftop"],
    added: "Lin",
    addedNote: "Added",
  },
};

type Copy = (typeof COPY)["zh"];

function Window({ title, meta, children }: { title: ReactNode; meta?: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.window}>
      <div className={styles.bar}>
        <span className={styles.barTitle}>{title}</span>
        {meta ? <span className={styles.barMeta}>{meta}</span> : null}
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}

/** Script → cut: the viewer follows the playhead across four shots. */
function FilmScene({ c }: { c: Copy }) {
  const shots = ["rain-man", "red-coat", "train", "set"];
  return (
    <Window title={c.episode} meta={<span className={styles.timecode} />}>
      <div className={styles.viewer}>
        {shots.map((id, i) => (
          <img key={id} src={`${THUMB}/${id}.jpg`} alt="" className={styles.frame} style={vars({ "--i": i })} />
        ))}
      </div>
      <div className={styles.timeline}>
        <div className={styles.ruler} />
        <div className={styles.trackRow}>
          <span className={styles.trackLabel}>V1</span>
          <div className={styles.clips}>
            {shots.map((id, i) => (
              <span key={id} className={styles.clip} style={vars({ "--i": i })}>
                <img src={`${THUMB}/${id}.jpg`} alt="" />
              </span>
            ))}
          </div>
        </div>
        <div className={styles.trackRow}>
          <span className={styles.trackLabel}>A1</span>
          <div className={styles.wave}>
            {Array.from({ length: 48 }, (_, i) => (
              <span key={i} style={vars({ "--h": `${28 + ((i * 37) % 64)}%` })} />
            ))}
          </div>
        </div>
        <span className={styles.playhead} />
      </div>
    </Window>
  );
}

/** In board units (1 = 1cqw); node boxes below use the same grid. */
const LINKS = ["M25 14.9 C 30 14.9, 27.5 32.9, 32.5 32.9", "M53.5 32.9 C 58.5 32.9, 56 14.9, 61 14.9"];

/** Nodes wired on a board; the cursor runs the last node and it renders. */
function CanvasScene({ c }: { c: Copy }) {
  const reduce = useReducedMotion();
  const nodes = [
    { id: "rooftop", label: c.image, icon: "layouts-layout-grid", x: 4, y: 9 },
    { id: "premiere", label: c.video, icon: "playback-video", x: 32.5, y: 27 },
    { id: "theater", label: c.shot, icon: "playback-film", x: 61, y: 9 },
  ] as const;
  return (
    <Window title={c.board} meta="100%">
      <div className={styles.board}>
        <svg className={styles.links} viewBox="0 0 86 55.6" aria-hidden="true">
          {LINKS.map((d, i) => (
            <path key={d} d={d} pathLength={1} className={styles.link} style={vars({ "--i": i })} />
          ))}
          {!reduce
            ? LINKS.map((d, i) => (
                <circle key={d} r="0.55" className={styles.spark}>
                  <animateMotion dur="1.8s" begin={`${0.9 + i * 0.5}s`} repeatCount="indefinite" path={d} />
                </circle>
              ))
            : null}
        </svg>
        {nodes.map((n, i) => (
          <span
            key={n.id}
            className={styles.node}
            data-last={i === nodes.length - 1 || undefined}
            style={vars({ "--i": i, left: `${n.x}cqw`, top: `${n.y}cqw` })}
          >
            <span className={styles.nodeMedia}>
              <img src={`${THUMB}/${n.id}.jpg`} alt="" />
              {i === nodes.length - 1 ? <span className={styles.nodeLoading}>{c.generating}</span> : null}
            </span>
            <span className={styles.nodeFoot}>
              <Icon name={n.icon} size={10} aria-hidden="true" />
              {n.label}
            </span>
            <span className={styles.portIn} />
            <span className={styles.portOut} />
          </span>
        ))}
        <svg className={styles.cursor} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 1.5 L13 8 L8 9.2 L5.6 14 Z" />
        </svg>
      </div>
    </Window>
  );
}

/** One prompt in, a vertical cut out with word-timed captions. */
function ShortScene({ c }: { c: Copy }) {
  return (
    <div className={styles.short}>
      <div className={styles.promptCard}>
        <span className={styles.promptLabel}>
          <Icon name="tools-sparkles" size={10} aria-hidden="true" />
          {c.prompt}
        </span>
        <p className={styles.promptText}>
          <span>{c.promptText}</span>
        </p>
        <div className={styles.promptFoot}>
          <span className={styles.chip}>9:16</span>
          <span className={styles.chip}>15s</span>
          <span className={styles.generate}>{c.generate}</span>
        </div>
      </div>
      <div className={styles.phone}>
        <img src={`${THUMB}/red-coat-v.jpg`} alt="" />
        <span className={styles.storyBar} />
        <span className={styles.subtitle}>
          {c.caption.map((w, i) => (
            <Fragment key={i}>
              {i > 0 ? c.wordGap : null}
              <span style={vars({ "--i": i })}>{w}</span>
            </Fragment>
          ))}
        </span>
      </div>
    </div>
  );
}

/** Sources on the left adapt into a screenplay that writes itself. */
function ScriptScene({ c }: { c: Copy }) {
  const icons = ["documents-book-bookmark", "tools-sparkles", "playback-film"] as const;
  return (
    <Window title={c.doc} meta={<Icon name="documents-file-pen-line" size={11} aria-hidden="true" />}>
      <div className={styles.doc}>
        <ul className={styles.sources}>
          {c.sources.map((name, i) => (
            <li key={name} data-on={i === 0 || undefined} style={vars({ "--i": i })}>
              <Icon name={icons[i]} size={10} aria-hidden="true" />
              <span>{name}</span>
              {i === 0 ? <em>{c.converting}</em> : null}
            </li>
          ))}
        </ul>
        <div className={styles.page}>
          {c.script.map((l, i) => (
            <p key={i} className={`${styles.ln} ${styles[l.kind]}`} style={vars({ "--i": i })}>
              {l.text}
            </p>
          ))}
          <span className={styles.caret} />
        </div>
      </div>
    </Window>
  );
}

/** A new character files into the shared library. */
function AssetScene({ c }: { c: Copy }) {
  const shelf = ["train", "theater", "set", "rain-man", "rooftop"];
  return (
    <Window
      title={c.library}
      meta={
        <span className={styles.tabs}>
          {c.tabs.map((t, i) => (
            <span key={t} data-on={i === 0 || undefined}>
              {t}
            </span>
          ))}
        </span>
      }
    >
      <div className={styles.grid}>
        <span className={`${styles.card} ${styles.cardNew}`}>
          <img src={`${THUMB}/red-coat.jpg`} alt="" />
          <span className={styles.cardName}>{c.added}</span>
        </span>
        {shelf.map((id, i) => (
          <span key={id} className={styles.card} style={vars({ "--i": i })}>
            <img src={`${THUMB}/${id}.jpg`} alt="" />
            <span className={styles.cardName}>{c.assets[i]}</span>
          </span>
        ))}
      </div>
      <span className={styles.toast}>
        <span className={styles.toastDot} />
        {c.added} · {c.addedNote}
      </span>
    </Window>
  );
}

const SCENES: Record<string, (p: { c: Copy }) => ReactElement> = {
  film: FilmScene,
  canvas: CanvasScene,
  short: ShortScene,
  script: ScriptScene,
  asset: AssetScene,
};

export function LoginBannerMotion({ id }: { id: string }) {
  const { locale } = useLocale();
  const Scene = SCENES[id];
  if (!Scene) return null;
  return (
    <div className={styles.stage} data-scene={id} aria-hidden="true">
      <Scene c={locale.startsWith("zh") ? COPY.zh : COPY.en} />
    </div>
  );
}
