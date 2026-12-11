export type SpaceKind = "film" | "short" | "redraw" | "canvas" | "script";
export type SpaceStatus = "draft" | "generating" | "done";
/** How this project burns model credits. */
export type SpaceCreditMode = "独立额度" | "团队共享积分";

type L10n = { zh: string; en: string };

export type SpaceProject = {
  id: string;
  name: L10n;
  kind: SpaceKind;
  status: SpaceStatus;
  /** 0-100, meaningful while generating. */
  progress: number;
  /** Minutes since the last edit (prototype data, so it never goes stale). */
  editedMin: number;
  /** Hue of the generated cover (oklch). */
  hue: number;
  /** Optional custom cover image (data URL). */
  cover?: string;
  /** Custom folder tint (a FOLDER_COLORS id); unset follows the brand accent. */
  folderColor?: string;
  /** "me" or the name of whoever shared it with me. */
  owner: "me" | L10n;
  collaborators: string[];
  /** Shots, nodes or pages, whichever fits the kind. */
  items: number;
  /** Days ago it was moved to the trash. */
  trashedDays?: number;
  /** Model credit consumption type. */
  creditMode: SpaceCreditMode;
  /** Remaining available credits for this project. */
  creditRemaining: number;
  /** Total credits for the pie (quota or shared pool). */
  creditTotal: number;
};

/** Folder tints offered in the project menu. */
export const FOLDER_COLORS = [
  { id: "blue", value: "oklch(0.68 0.16 250)", zh: "蓝色", en: "Blue" },
  { id: "purple", value: "oklch(0.66 0.18 300)", zh: "紫色", en: "Purple" },
  { id: "pink", value: "oklch(0.72 0.17 350)", zh: "粉色", en: "Pink" },
  { id: "red", value: "oklch(0.65 0.19 25)", zh: "红色", en: "Red" },
  { id: "orange", value: "oklch(0.74 0.16 60)", zh: "橙色", en: "Orange" },
  { id: "yellow", value: "oklch(0.82 0.15 95)", zh: "黄色", en: "Yellow" },
  { id: "green", value: "oklch(0.72 0.16 150)", zh: "绿色", en: "Green" },
  { id: "teal", value: "oklch(0.74 0.12 200)", zh: "青色", en: "Teal" },
  { id: "gray", value: "oklch(0.65 0.02 260)", zh: "灰色", en: "Gray" },
] as const;

export function folderTint(id: string | undefined): string | undefined {
  return FOLDER_COLORS.find((color) => color.id === id)?.value;
}

export const SPACE = {
  owner: "创意工作室",
  storageUsedGb: 12.4,
  storageTotalGb: 50,
  points: 19000,
  trashRetentionDays: 30,
};

export const KIND_ORDER: SpaceKind[] = ["film", "short", "redraw", "canvas", "script"];

export const KIND_ICON: Record<SpaceKind, string> = {
  film: "playback-film",
  short: "playback-video",
  redraw: "schedule-refresh-cw",
  canvas: "layouts-layout-grid",
  script: "documents-file-text",
};

export const KIND_HUE: Record<SpaceKind, number> = {
  film: 25,
  short: 200,
  redraw: 95,
  canvas: 300,
  script: 55,
};

export const PROJECTS_SEED: SpaceProject[] = [
  {
    id: "sp-1",
    name: { zh: "都市情感短剧", en: "Urban romance" },
    kind: "film",
    status: "generating",
    progress: 62,
    editedMin: 12,
    hue: 25,
    owner: "me",
    collaborators: ["林晓舟", "周衡"],
    items: 24,
    creditMode: "独立额度",
    creditRemaining: 3600,
    creditTotal: 6000,
  },
  {
    id: "sp-2",
    name: { zh: "夜行者", en: "Night Walk" },
    kind: "film",
    status: "done",
    progress: 100,
    editedMin: 190,
    hue: 265,
    owner: "me",
    collaborators: [],
    items: 18,
    creditMode: "独立额度",
    creditRemaining: 12840,
    creditTotal: 19000,
  },
  {
    id: "sp-3",
    name: { zh: "古风悬疑漫剧", en: "Ancient mystery" },
    kind: "film",
    status: "generating",
    progress: 35,
    editedMin: 1500,
    hue: 150,
    owner: { zh: "林晓舟", en: "Lin Xiaozhou" },
    collaborators: ["创意工作室", "周衡"],
    items: 30,
    creditMode: "团队共享积分",
    creditRemaining: 912483,
    creditTotal: 913643,
  },
  {
    id: "sp-4",
    name: { zh: "品牌宣传片", en: "Brand film" },
    kind: "short",
    status: "done",
    progress: 100,
    editedMin: 2900,
    hue: 205,
    owner: "me",
    collaborators: ["陈可"],
    items: 8,
    creditMode: "独立额度",
    creditRemaining: 2100,
    creditTotal: 3000,
  },
  {
    id: "sp-5",
    name: { zh: "15 秒产品开箱", en: "15s unboxing" },
    kind: "short",
    status: "draft",
    progress: 0,
    editedMin: 300,
    hue: 335,
    owner: "me",
    collaborators: [],
    items: 3,
    creditMode: "独立额度",
    creditRemaining: 19000,
    creditTotal: 19000,
  },
  {
    id: "sp-6",
    name: { zh: "国风转绘实验", en: "Ink-wash restyle" },
    kind: "redraw",
    status: "generating",
    progress: 78,
    editedMin: 42,
    hue: 95,
    owner: "me",
    collaborators: [],
    items: 1,
    creditMode: "独立额度",
    creditRemaining: 8450,
    creditTotal: 12000,
  },
  {
    id: "sp-7",
    name: { zh: "世界观画布", en: "Worldbuilding canvas" },
    kind: "canvas",
    status: "draft",
    progress: 0,
    editedMin: 5800,
    hue: 300,
    owner: "me",
    collaborators: [],
    items: 46,
    creditMode: "独立额度",
    creditRemaining: 5200,
    creditTotal: 8000,
  },
  {
    id: "sp-8",
    name: { zh: "分镜参考板", en: "Storyboard refs" },
    kind: "canvas",
    status: "done",
    progress: 100,
    editedMin: 8600,
    hue: 175,
    owner: { zh: "苏晴", en: "Su Qing" },
    collaborators: ["创意工作室"],
    items: 22,
    creditMode: "团队共享积分",
    creditRemaining: 912483,
    creditTotal: 913643,
  },
  {
    id: "sp-9",
    name: { zh: "第一季剧本大纲", en: "Season 1 outline" },
    kind: "script",
    status: "draft",
    progress: 0,
    editedMin: 1700,
    hue: 55,
    owner: "me",
    collaborators: [],
    items: 12,
    creditMode: "独立额度",
    creditRemaining: 15600,
    creditTotal: 19000,
  },
  {
    id: "sp-10",
    name: { zh: "旧版试拍", en: "Pilot cut (old)" },
    kind: "film",
    status: "done",
    progress: 100,
    editedMin: 6000,
    hue: 20,
    owner: "me",
    collaborators: [],
    items: 9,
    creditMode: "独立额度",
    creditRemaining: 420,
    creditTotal: 2000,
    trashedDays: 3,
  },
  {
    id: "sp-11",
    name: { zh: "未采用的转绘", en: "Discarded restyle" },
    kind: "redraw",
    status: "done",
    progress: 100,
    editedMin: 20000,
    hue: 120,
    owner: "me",
    collaborators: [],
    items: 1,
    creditMode: "独立额度",
    creditRemaining: 80,
    creditTotal: 500,
    trashedDays: 24,
  },
];

/** Files live inside a project. Every project holds all four kinds. */
export type FileKind = "episode" | "canvas" | "short" | "script";

export const FILE_KIND_ORDER: FileKind[] = ["episode", "canvas", "short", "script"];

export const FILE_KIND_ICON: Record<FileKind, string> = {
  episode: "playback-film",
  canvas: "layouts-layout-grid",
  short: "playback-video",
  script: "documents-file-text",
};

/** Short file-extension style labels shown on project file tiles. */
export const FILE_KIND_EXT: Record<FileKind, string> = {
  episode: "EP",
  canvas: "CV",
  short: "CLIP",
  script: "TXT",
};

export type ProjectFile = {
  id: string;
  kind: FileKind;
  name: L10n;
  status: SpaceStatus;
  progress: number;
  /** Minutes since this file was last edited. */
  editedMin: number;
  /** Optional cover image (data URL) set by the user. */
  cover?: string;
  /** Member the file was handed over to (shown on the card). */
  handedTo?: string;
};

/**
 * Prototype data: derives a stable set of files from the project's id and
 * item count, so the same project always shows the same files.
 */
export function filesOf(project: SpaceProject): ProjectFile[] {
  const seed = project.items;
  // A project with no content yet has no files; the user creates them.
  if (seed <= 0) return [];
  const counts: Record<FileKind, number> = {
    episode: Math.min(6, Math.max(1, Math.round(seed / 6))),
    canvas: 1 + (seed % 3),
    short: 1 + (seed % 2),
    script: 1,
  };
  const files: ProjectFile[] = [];
  for (const kind of FILE_KIND_ORDER) {
    for (let n = 1; n <= counts[kind]; n++) {
      const index = files.length;
      const name: L10n =
        kind === "episode"
          ? { zh: `第 ${n} 集`, en: `Episode ${n}` }
          : kind === "canvas"
            ? n === 1
              ? { zh: "总览画布", en: "Overview canvas" }
              : { zh: `分镜画布 ${n - 1}`, en: `Storyboard canvas ${n - 1}` }
            : kind === "short"
              ? { zh: `短视频 ${n}`, en: `Short ${n}` }
              : { zh: `剧本 ${n}`, en: `Script ${n}` };
      // The first file of a generating project carries its live progress.
      const live = project.status === "generating" && index === 0;
      const status: SpaceStatus = live ? "generating" : index % 4 === 3 ? "draft" : "done";
      files.push({
        id: `${project.id}-${kind}-${n}`,
        kind,
        name,
        status,
        progress: live ? project.progress : status === "done" ? 100 : 0,
        editedMin: project.editedMin + index * 53,
      });
    }
  }
  return files;
}
