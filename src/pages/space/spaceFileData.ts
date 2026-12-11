import type { ProjectFile, SpaceStatus } from "./spaceData";

type L10n = { zh: string; en: string };

/** Stable small number from a string, so prototype content never changes between renders. */
export function hashOf(text: string) {
  let value = 0;
  for (let index = 0; index < text.length; index += 1) value = (value * 31 + text.charCodeAt(index)) % 9973;
  return value;
}

/* ---------- Episodes: shot list ---------- */

export type Shot = { n: number; text: L10n; sec: number; status: SpaceStatus };

const SHOT_TEXTS: L10n[] = [
  { zh: "清晨的老街，雾气未散，女主推开木门。", en: "Old street at dawn, mist still hanging. She pushes open a wooden door." },
  { zh: "近景：她停在门口，看见桌上未拆的信。", en: "Close-up: she stops at the doorway and sees an unopened letter on the table." },
  { zh: "切到男主的背影，他站在窗前没有回头。", en: "Cut to his back at the window. He does not turn around." },
  { zh: "两人隔着桌子对话，镜头缓慢推近。", en: "They talk across the table while the camera pushes in slowly." },
  { zh: "插入镜头：信纸上被水渍晕开的字迹。", en: "Insert: handwriting blurred by a water stain on the letter." },
  { zh: "她转身离开，门外的光把影子拉长。", en: "She turns to leave. The light outside stretches her shadow." },
  { zh: "俯拍：街角的人群与雨伞汇成一片。", en: "Top shot: umbrellas and a crowd merge at the street corner." },
  { zh: "结尾定格，字幕淡入。", en: "Freeze on the last frame as the title fades in." },
];

export function shotsOf(file: ProjectFile): Shot[] {
  const count = 6 + (hashOf(file.id) % 3);
  const done = file.status === "done" ? count : file.status === "generating" ? Math.floor((file.progress / 100) * count) : 0;
  return Array.from({ length: count }, (_, index) => ({
    n: index + 1,
    text: SHOT_TEXTS[index % SHOT_TEXTS.length],
    sec: 3 + ((index * 2 + hashOf(file.id)) % 5),
    status: index < done ? "done" : file.status === "generating" && index === done ? "generating" : "draft",
  }));
}

/* ---------- Shorts: versions ---------- */

export type Version = { id: string; label: string; minutesAgo: number; note: L10n };

export function versionsOf(file: ProjectFile): Version[] {
  const base = file.editedMin;
  return [
    { id: "v3", label: "v3", minutesAgo: base, note: { zh: "调整节奏，缩短结尾", en: "Tighter pacing, shorter ending" } },
    { id: "v2", label: "v2", minutesAgo: base + 180, note: { zh: "更换配乐与字幕样式", en: "New music and caption style" } },
    { id: "v1", label: "v1", minutesAgo: base + 1440, note: { zh: "首版生成", en: "First generation" } },
  ];
}

/* ---------- Canvas: nodes and links ---------- */

export type CanvasNode = {
  id: string;
  title: L10n;
  kind: "script" | "character" | "scene" | "image" | "video";
  /** Position as a percentage of the canvas. */
  x: number;
  y: number;
};

export const CANVAS_NODES: CanvasNode[] = [
  { id: "n1", title: { zh: "剧本大纲", en: "Outline" }, kind: "script", x: 4, y: 12 },
  { id: "n2", title: { zh: "女主角", en: "Lead role" }, kind: "character", x: 4, y: 58 },
  { id: "n3", title: { zh: "老街清晨", en: "Old street, dawn" }, kind: "scene", x: 36, y: 6 },
  { id: "n4", title: { zh: "分镜草图", en: "Storyboard" }, kind: "image", x: 36, y: 52 },
  { id: "n5", title: { zh: "镜头 01–04", en: "Shots 01–04" }, kind: "video", x: 70, y: 14 },
  { id: "n6", title: { zh: "镜头 05–08", en: "Shots 05–08" }, kind: "video", x: 70, y: 60 },
];

export const CANVAS_LINKS: [string, string][] = [
  ["n1", "n3"],
  ["n1", "n4"],
  ["n2", "n4"],
  ["n3", "n5"],
  ["n4", "n5"],
  ["n4", "n6"],
];

/* ---------- Scripts: scenes ---------- */

export type ScriptScene = {
  heading: L10n;
  action: L10n;
  lines: { who: L10n; text: L10n }[];
};

export const SCRIPT_SCENES: ScriptScene[] = [
  {
    heading: { zh: "场 1 · 老街 · 清晨", en: "Scene 1 · Old street · Dawn" },
    action: { zh: "雾气未散。木门被推开，吱呀一声。", en: "Mist lingers. A wooden door creaks open." },
    lines: [
      { who: { zh: "林夏", en: "Lin Xia" }, text: { zh: "你还是回来了。", en: "So you came back." } },
      { who: { zh: "周行", en: "Zhou Xing" }, text: { zh: "我只是来拿东西。", en: "I only came for my things." } },
    ],
  },
  {
    heading: { zh: "场 2 · 屋内 · 上午", en: "Scene 2 · Inside · Morning" },
    action: { zh: "桌上放着一封未拆的信，水渍晕开了一角。", en: "An unopened letter on the table, one corner blurred by water." },
    lines: [
      { who: { zh: "林夏", en: "Lin Xia" }, text: { zh: "这封信，你为什么不打开？", en: "Why haven't you opened this letter?" } },
      { who: { zh: "周行", en: "Zhou Xing" }, text: { zh: "我怕里面写的是真话。", en: "I am afraid it says something true." } },
    ],
  },
  {
    heading: { zh: "场 3 · 街角 · 傍晚", en: "Scene 3 · Street corner · Dusk" },
    action: { zh: "雨开始下。人群撑起伞，她逆着人流走远。", en: "Rain begins. Umbrellas open. She walks away against the crowd." },
    lines: [{ who: { zh: "周行", en: "Zhou Xing" }, text: { zh: "等一下——", en: "Wait—" } }],
  },
];

export function creditsOf(file: ProjectFile) {
  return (2 + (hashOf(file.id) % 7)) * 40;
}
