import { RECENT_FEED } from "./recent-feed";

export type CreateKind = "script" | "film" | "canvas" | "video" | "marketing";

/** Home create-tab order: 短剧 → 创作 → 画布 → 营销 → 剧本. Default selection is 短剧. */
export const CREATE_KIND_ORDER: readonly CreateKind[] = ["film", "video", "canvas", "marketing", "script"];
export const DEFAULT_CREATE_KIND: CreateKind = "film";

const COVER = (id: string) => `https://cdn.recent.design/items/${id}/og/600.webp`;

const CREATE_KIND_DEFS: Record<
  CreateKind,
  {
    label: string;
    headline: string;
    title: string;
    href: string;
    tools: { label: string; href: string }[];
  }
> = {
  script: {
    label: "剧本",
    headline: "一句灵感，AI 写出完整剧本",
    title: "AI 写剧本",
    href: "/script",
    tools: [
      { label: "剧本分析", href: "/script" },
      { label: "视频转剧本", href: "/script" },
      { label: "小说改剧本", href: "/script" },
      { label: "灵感对话", href: "/script" },
    ],
  },
  film: {
    label: "短剧",
    headline: "上传剧本，AI 拆好角色、场景和分镜，每一步都能改",
    title: "一键出片",
    href: "/film",
    tools: [
      { label: "解说剧一键流", href: "/film" },
      { label: "短剧一键流", href: "/film" },
      { label: "导演级分镜", href: "/redraw" },
      { label: "成本硬控", href: "/asset" },
    ],
  },
  canvas: {
    label: "画布",
    headline: "在画布里自由串联图片和视频",
    title: "新建画布创作",
    href: "/canvas",
    tools: [
      { label: "3D 导演台", href: "/canvas" },
      { label: "音频生成", href: "/canvas" },
      { label: "全能参考", href: "/canvas" },
      { label: "720°全景图", href: "/canvas" },
    ],
  },
  marketing: {
    label: "营销",
    headline: "上传商品素材，让卖点变成海报、主图或带货短片",
    title: "营销智能工坊",
    href: "/short",
    tools: [
      { label: "图片生成", href: "/short" },
      { label: "视频生成", href: "/short" },
      { label: "热门 Skill", href: "/short" },
    ],
  },
  video: {
    label: "创作",
    headline: "一句话，生成一条短视频",
    title: "一句话做短视频",
    href: "/short",
    tools: [
      { label: "热门 Skill", href: "/short" },
      { label: "爆款复刻", href: "/short" },
      { label: "视频生成", href: "/short" },
      { label: "图片生成", href: "/short" },
    ],
  },
};

export const CREATE_KINDS: {
  id: CreateKind;
  label: string;
  headline: string;
  title: string;
  href: string;
  tools: { label: string; href: string }[];
}[] = CREATE_KIND_ORDER.map((id) => ({ id, ...CREATE_KIND_DEFS[id] }));

export const MODELS = [
  { name: "Seedance 2.0", kind: "视频生成" },
  { name: "Veo 3.1", kind: "视频生成 · 带音效" },
  { name: "Kling 2.5 Turbo", kind: "视频生成" },
  { name: "Wan 2.5", kind: "视频生成" },
  { name: "Nano Banana", kind: "图片编辑" },
];

export type ActivityId =
  | "freeFirst"
  | "creatorSupport"
  | "double11"
  | "contest"
  | "trialVip"
  | "modelSeedance"
  | "modelKling"
  | "modelHappyWan"
  | "featureStoryboard"
  | "featureHandover";

/** `{locale}` is replaced with `zh` / `en` at render time; copy is baked into the art. */
const ACT_ART = (name: string) => `/assets/home/acts/${name}-{locale}.jpg?v=12`;

export const ACTIVITIES: {
  id: ActivityId;
  href: string;
  art: string;
}[] = [
  { id: "modelSeedance", href: "/film", art: ACT_ART("model-seedance") },
  { id: "modelKling", href: "/short", art: ACT_ART("model-kling") },
  { id: "featureStoryboard", href: "/canvas", art: ACT_ART("feature-storyboard") },
  { id: "freeFirst", href: "/film", art: ACT_ART("free-first") },
  { id: "modelHappyWan", href: "/film", art: ACT_ART("model-happywan") },
  { id: "featureHandover", href: "/space", art: ACT_ART("feature-handover") },
  { id: "creatorSupport", href: "/short", art: ACT_ART("creator-support") },
  { id: "double11", href: "/", art: ACT_ART("membership") },
  { id: "contest", href: "/contest", art: ACT_ART("contest") },
  { id: "trialVip", href: "/", art: COVER("cn91uhn") },
];

export const FEED_FILTERS_BY_KIND: Record<CreateKind, readonly string[]> = {
  script: ["全部", "热门剧本", "短剧剧本", "解说脚本", "小说改编", "灵感对话"],
  film: ["全部", "爆款 AI 剧", "专业影视", "解说剧", "短剧成片", "分镜精选"],
  canvas: ["全部", "精选画布", "全景场景", "图生视频", "野生创作者"],
  marketing: ["全部", "商品海报", "电商主图", "带货短片"],
  video: ["全部", "短视频", "爆款复刻", "声漫剧场", "热门 Skill", "图片成片"],
};

/** @deprecated Prefer FEED_FILTERS_BY_KIND; kept for callers that still expect a flat list. */
export const FEED_FILTERS = FEED_FILTERS_BY_KIND.film;

export type FeedFilter = string;

const FEED_KINDS: {
  createKind: CreateKind;
  chip: string;
  meta: string;
  href: string;
  action: string;
}[] = [
  { createKind: "script", chip: "热门剧本", meta: "剧本", href: "/script", action: "做同款" },
  { createKind: "script", chip: "短剧剧本", meta: "剧本", href: "/script", action: "做同款" },
  { createKind: "script", chip: "解说脚本", meta: "剧本", href: "/script", action: "做同款" },
  { createKind: "script", chip: "小说改编", meta: "剧本", href: "/script", action: "做同款" },
  { createKind: "script", chip: "灵感对话", meta: "剧本", href: "/script", action: "做同款" },
  { createKind: "film", chip: "爆款 AI 剧", meta: "短剧", href: "/film", action: "做同款" },
  { createKind: "film", chip: "专业影视", meta: "影视", href: "/film", action: "做同款" },
  { createKind: "film", chip: "解说剧", meta: "影视", href: "/film", action: "做同款" },
  { createKind: "film", chip: "短剧成片", meta: "短剧", href: "/film", action: "做同款" },
  { createKind: "film", chip: "分镜精选", meta: "影视", href: "/redraw", action: "做同款" },
  { createKind: "canvas", chip: "精选画布", meta: "画布", href: "/canvas", action: "做同款" },
  { createKind: "canvas", chip: "Skill", meta: "画布", href: "/canvas", action: "做同款" },
  { createKind: "canvas", chip: "全景场景", meta: "画布", href: "/canvas", action: "做同款" },
  { createKind: "canvas", chip: "图生视频", meta: "画布", href: "/canvas", action: "做同款" },
  { createKind: "canvas", chip: "野生创作者", meta: "产品展示", href: "/canvas", action: "做同款" },
  { createKind: "video", chip: "短视频", meta: "短视频", href: "/short", action: "拍同款" },
  { createKind: "video", chip: "爆款复刻", meta: "短视频", href: "/short", action: "拍同款" },
  { createKind: "video", chip: "声漫剧场", meta: "声漫", href: "/short", action: "拍同款" },
  { createKind: "video", chip: "热门 Skill", meta: "短视频", href: "/short", action: "拍同款" },
  { createKind: "video", chip: "图片成片", meta: "短视频", href: "/short", action: "拍同款" },
];

export const CREATOR_BADGES = {
  sprout: "/assets/badges/sprout.png",
  verified: "/assets/badges/verified.png",
  chief: "/assets/badges/chief.png",
  mentor: "/assets/badges/mentor.png",
} as const;

export type CreatorBadge = keyof typeof CREATOR_BADGES;

/** Stable per author. Empty slots stay unbadged. */
const AUTHOR_BADGES: (CreatorBadge | undefined)[] = [
  "sprout",
  "verified",
  "chief",
  "mentor",
  undefined,
  "sprout",
  "verified",
  "chief",
  undefined,
  "mentor",
];

const FEED_LIKES = [
  1043, 1532, 1689, 958, 1675, 1924, 1376, 1932, 2140, 1288, 1764, 890, 2416, 1102, 1560, 2033, 974, 1844, 1320, 2218,
  1496, 860, 1788, 2065, 1124, 2341, 987, 1650, 1888, 1422, 2099, 763, 1577, 1910, 1205, 2488, 1333, 1701, 2156, 944,
  1812, 1267, 2390, 1088, 1623, 1975, 1450, 2211, 890, 1744, 2056, 1180, 1866, 1399, 2288, 1012, 1598, 1943, 1477, 2160,
  922, 1711, 2022, 1245, 1833, 1366, 2255, 1055, 1600, 1988, 1411, 2199, 877, 1755, 2077, 1155, 1890, 1300, 2322, 999,
  1544, 1901, 1433, 2122, 933, 1688, 2001, 1222, 1800, 1355, 2277, 1077, 1633, 1955, 1488, 2188, 911, 1777, 2044, 1199,
];


export type FeedItemData = {
  title: string;
  meta: string;
  author: string;
  like: number;
  /** Play count shown on hover; always above likes. */
  plays: number;
  chip: string;
  createKind: CreateKind;
  art: string;
  /** Muted looping preview played inside the card cover. */
  video: string;
  avatar: string;
  action: string;
  href: string;
  awarded?: boolean;
  verified?: boolean;
  badge?: CreatorBadge;
};

/** First-party showcase clip (AI-generated), pinned at the top of the feed. */
const VISTAP_FEED_ITEM: FeedItemData = {
  title: "Vistap Layers",
  meta: "画布",
  author: "Vistap",
  like: 2486,
  plays: 31240,
  chip: "精选画布",
  createKind: "canvas",
  art: "/assets/feed/vistap-agate-poster.jpg",
  video: "/assets/feed/vistap-agate.mp4",
  avatar: "/favicon.svg",
  action: "做同款",
  href: "/canvas",
  awarded: false,
  verified: true,
  badge: "chief",
};

export const FEED_ITEMS: FeedItemData[] = [
  VISTAP_FEED_ITEM,
  ...RECENT_FEED.map((row, index): FeedItemData => {
  const kind = FEED_KINDS[index % FEED_KINDS.length];
  return {
    title: row.title,
    meta: kind.meta,
    author: row.author,
    like: FEED_LIKES[index % FEED_LIKES.length],
    plays: FEED_LIKES[index % FEED_LIKES.length] * (9 + (index % 7)),
    chip: kind.chip,
    createKind: kind.createKind,
    art: row.poster,
    video: row.video,
    avatar: row.avatar,
    action: kind.action,
    href: kind.href,
    awarded: false,
    verified: row.verified,
    badge: AUTHOR_BADGES[index % AUTHOR_BADGES.length],
  };
}),
];
