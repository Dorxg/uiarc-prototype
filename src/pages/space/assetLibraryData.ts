/**
 * Prototype data for 素材库. Everything is derived deterministically from ids so the
 * same asset always shows up with the same name, tags and colour.
 */

export type L10n = { zh: string; en: string };
export type Lang = "zh" | "en";

export type OfficialCat = "character" | "outfit" | "scene" | "prop";
export type AssetCat = OfficialCat | "creature" | "effect";

export const OFFICIAL_CATS: OfficialCat[] = ["character", "outfit", "scene", "prop"];
export const ALL_CATS: AssetCat[] = ["outfit", "character", "scene", "prop", "creature", "effect"];

export const CAT_LABEL: Record<AssetCat, L10n> = {
  character: { zh: "角色", en: "Characters" },
  outfit: { zh: "服装", en: "Outfits" },
  scene: { zh: "场景", en: "Scenes" },
  prop: { zh: "道具", en: "Props" },
  creature: { zh: "生物", en: "Creatures" },
  effect: { zh: "特效", en: "Effects" },
};

export const CAT_ICON: Record<AssetCat, string> = {
  character: "indicators-circle-user",
  outfit: "tools-crown",
  scene: "playback-image",
  prop: "tools-star",
  creature: "tools-heart",
  effect: "tools-sparkles",
};

export const STYLE_IDS = ["os-real", "os-3d", "os-2d", "cn-real", "cn-3d", "cn-2d"] as const;
export type StyleId = (typeof STYLE_IDS)[number];

export const STYLE_LABEL: Record<StyleId, L10n> = {
  "os-real": { zh: "海外AI真人", en: "Overseas AI live-action" },
  "os-3d": { zh: "海外3D漫", en: "Overseas 3D comic" },
  "os-2d": { zh: "海外2D漫", en: "Overseas 2D comic" },
  "cn-real": { zh: "国内AI真人", en: "China AI live-action" },
  "cn-3d": { zh: "国内3D漫", en: "China 3D comic" },
  "cn-2d": { zh: "国内2D漫", en: "China 2D comic" },
};

/** Filter tags offered by 标签筛选, per category. */
export const TAGS: Record<OfficialCat, L10n[]> = {
  character: [
    { zh: "男性", en: "Male" },
    { zh: "女性", en: "Female" },
    { zh: "青年", en: "Young adult" },
    { zh: "中年", en: "Middle-aged" },
    { zh: "古风", en: "Period" },
    { zh: "现代", en: "Modern" },
  ],
  outfit: [
    { zh: "上装", en: "Tops" },
    { zh: "下装", en: "Bottoms" },
    { zh: "礼服", en: "Formal" },
    { zh: "古装", en: "Period" },
    { zh: "制服", en: "Uniform" },
    { zh: "日常", en: "Casual" },
  ],
  scene: [
    { zh: "室内", en: "Indoor" },
    { zh: "室外", en: "Outdoor" },
    { zh: "古风", en: "Period" },
    { zh: "现代", en: "Modern" },
    { zh: "夜景", en: "Night" },
    { zh: "办公", en: "Office" },
  ],
  prop: [
    { zh: "武器", en: "Weapons" },
    { zh: "饰品", en: "Accessories" },
    { zh: "家具", en: "Furniture" },
    { zh: "交通", en: "Vehicles" },
    { zh: "食物", en: "Food" },
    { zh: "科技", en: "Tech" },
  ],
};

export type OfficialAsset = {
  id: string;
  name: L10n;
  style: StyleId;
  cat: OfficialCat;
  tags: string[]; // zh tag labels, matched against TAGS
  hue: number;
};

const WORDS: Record<OfficialCat, { adj: L10n[]; noun: L10n[] }> = {
  character: {
    adj: [
      { zh: "阳光", en: "Sunny" },
      { zh: "冷峻", en: "Stoic" },
      { zh: "温婉", en: "Gentle" },
      { zh: "素雅", en: "Elegant" },
      { zh: "硬朗", en: "Rugged" },
      { zh: "儒雅", en: "Refined" },
      { zh: "甜美", en: "Sweet" },
      { zh: "英气", en: "Heroic" },
    ],
    noun: [
      { zh: "青年男子", en: "young man" },
      { zh: "青年女子", en: "young woman" },
      { zh: "少女", en: "girl" },
      { zh: "中年男子", en: "middle-aged man" },
      { zh: "知性女子", en: "poised woman" },
    ],
  },
  outfit: {
    adj: [
      { zh: "经典", en: "Classic" },
      { zh: "利落", en: "Sharp" },
      { zh: "飘逸", en: "Flowing" },
      { zh: "复古", en: "Vintage" },
      { zh: "简约", en: "Minimal" },
      { zh: "华丽", en: "Opulent" },
    ],
    noun: [
      { zh: "西装套装", en: "suit set" },
      { zh: "长款礼服", en: "evening gown" },
      { zh: "汉服", en: "hanfu" },
      { zh: "校服", en: "school uniform" },
      { zh: "风衣", en: "trench coat" },
    ],
  },
  scene: {
    adj: [
      { zh: "黄昏", en: "Dusk" },
      { zh: "雨夜", en: "Rainy night" },
      { zh: "晨光", en: "Morning" },
      { zh: "霓虹", en: "Neon" },
      { zh: "静谧", en: "Quiet" },
      { zh: "热闹", en: "Busy" },
    ],
    noun: [
      { zh: "咖啡馆", en: "café" },
      { zh: "办公室", en: "office" },
      { zh: "古宅庭院", en: "old courtyard" },
      { zh: "城市天台", en: "city rooftop" },
      { zh: "地铁站", en: "subway station" },
    ],
  },
  prop: {
    adj: [
      { zh: "古旧", en: "Antique" },
      { zh: "精致", en: "Fine" },
      { zh: "未来感", en: "Futuristic" },
      { zh: "手作", en: "Handmade" },
      { zh: "鎏金", en: "Gilded" },
      { zh: "磨砂", en: "Matte" },
    ],
    noun: [
      { zh: "长剑", en: "sword" },
      { zh: "怀表", en: "pocket watch" },
      { zh: "木椅", en: "wooden chair" },
      { zh: "手提箱", en: "briefcase" },
      { zh: "茶具", en: "tea set" },
    ],
  },
};

/** How many official assets exist per category in a style (prototype numbers). */
export function officialCount(style: StyleId, cat: OfficialCat): number {
  const base: Record<OfficialCat, number> = { character: 96, outfit: 72, scene: 80, prop: 64 };
  return Math.max(24, base[cat] - STYLE_IDS.indexOf(style) * 8);
}

export function hashOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const officialCache = new Map<string, OfficialAsset[]>();

export function officialAssets(style: StyleId, cat: OfficialCat): OfficialAsset[] {
  const key = `${style}:${cat}`;
  const cached = officialCache.get(key);
  if (cached) return cached;
  const words = WORDS[cat];
  const tagPool = TAGS[cat];
  const total = officialCount(style, cat);
  const list: OfficialAsset[] = [];
  for (let n = 0; n < total; n++) {
    const h = hashOf(`${key}:${n}`);
    const adj = words.adj[h % words.adj.length];
    const noun = words.noun[(h >>> 4) % words.noun.length];
    const serial = String(n + 1).padStart(3, "0");
    const first = tagPool[(h >>> 8) % tagPool.length].zh;
    const second = tagPool[(h >>> 12) % tagPool.length].zh;
    list.push({
      id: `${key}:${n}`,
      name: { zh: `${adj.zh}${noun.zh} ${serial}`, en: `${adj.en} ${noun.en} ${serial}` },
      style,
      cat,
      tags: first === second ? [first] : [first, second],
      hue: h % 360,
    });
  }
  officialCache.set(key, list);
  return list;
}

export function officialAssetById(id: string): OfficialAsset | undefined {
  const [style, cat, index] = id.split(":");
  if (!STYLE_IDS.includes(style as StyleId) || !OFFICIAL_CATS.includes(cat as OfficialCat)) return undefined;
  return officialAssets(style as StyleId, cat as OfficialCat)[Number(index)];
}

/* ---------- project assets ---------- */

export type ProjectAssetGroup = "public" | "human" | "generated";
export type ProjectAssetSource = "upload" | "ai" | "official";

export type ProjectAssetVia = "canvas" | "drama" | "short" | "restyle";

export const VIA_LABEL: Record<ProjectAssetVia, L10n> = {
  canvas: { zh: "画布生成", en: "Canvas" },
  drama: { zh: "短剧生成", en: "Drama" },
  short: { zh: "短视频生成", en: "Short video" },
  restyle: { zh: "转绘生成", en: "Restyle" },
};

const VIA_LIST: ProjectAssetVia[] = ["canvas", "drama", "short", "restyle"];
const MEMBERS: L10n[] = [
  { zh: "昆特", en: "Kunt" },
  { zh: "林晓舟", en: "Lin Xiaozhou" },
  { zh: "周衡", en: "Zhou Heng" },
  { zh: "陈可", en: "Chen Ke" },
];

export type ProjectAsset = {
  id: string;
  name: L10n;
  cat: AssetCat | string;
  group: ProjectAssetGroup;
  source: ProjectAssetSource;
  hue: number;
  /** Who created it (shown in 生成记录). */
  member: L10n;
  /** Generation entry point (shown in 生成记录). */
  via: ProjectAssetVia;
  /** 0 = today, 1 = yesterday … */
  dayOffset: number;
  /** Minutes since midnight. */
  minute: number;
};

export { MEMBERS };

const GROUPS: ProjectAssetGroup[] = ["public", "human", "generated"];
const SOURCES: ProjectAssetSource[] = ["official", "upload", "ai"];

export function projectAssetCount(project: { id: string; items: number }): number {
  return 2 + (hashOf(project.id) % 5) + (Math.abs(project.items) % 3);
}

export function projectAssets(project: { id: string; items: number }): ProjectAsset[] {
  const total = projectAssetCount(project);
  const list: ProjectAsset[] = [];
  for (let i = 0; i < total; i++) {
    const h = hashOf(`${project.id}:asset:${i}`);
    const cat = ALL_CATS[(h >>> 3) % ALL_CATS.length];
    const label = CAT_LABEL[cat];
    list.push({
      id: `${project.id}:asset:${i}`,
      name: { zh: `${label.zh}素材 ${i + 1}`, en: `${label.en.replace(/s$/, "")} asset ${i + 1}` },
      cat,
      group: GROUPS[i % GROUPS.length],
      source: SOURCES[(h >>> 7) % SOURCES.length],
      hue: h % 360,
      member: MEMBERS[(h >>> 11) % MEMBERS.length],
      via: VIA_LIST[(h >>> 5) % VIA_LIST.length],
      dayOffset: (h >>> 13) % 3,
      minute: 480 + ((h >>> 9) % 720),
    });
  }
  const extraGenerated = 14;
  for (let i = 0; i < extraGenerated; i++) {
    const h = hashOf(`${project.id}:gen:${i}`);
    const cat = ALL_CATS[(h >>> 2) % ALL_CATS.length];
    const label = CAT_LABEL[cat];
    list.push({
      id: `${project.id}:gen:${i}`,
      name: { zh: `${label.zh}生成 ${i + 1}`, en: `${label.en.replace(/s$/, "")} render ${i + 1}` },
      cat,
      group: "generated",
      source: "ai",
      hue: h % 360,
      member: MEMBERS[(h >>> 11) % MEMBERS.length],
      via: VIA_LIST[(h >>> 5) % VIA_LIST.length],
      dayOffset: i < 4 ? 0 : i < 8 ? 1 : i < 11 ? 2 : i < 13 ? 3 : 4,
      minute: 520 + ((h >>> 7) % 780),
    });
  }
  return list;
}

/* ---------- artists ---------- */

export const AGE_RANGES = ["u18", "18-25", "26-30", "31-35", "36-40", "41-50", "50+"] as const;
export type AgeRange = (typeof AGE_RANGES)[number];
export const AGE_LABEL: Record<AgeRange, L10n> = {
  u18: { zh: "18岁以下", en: "Under 18" },
  "18-25": { zh: "18-25岁", en: "18–25" },
  "26-30": { zh: "26-30岁", en: "26–30" },
  "31-35": { zh: "31-35岁", en: "31–35" },
  "36-40": { zh: "36-40岁", en: "36–40" },
  "41-50": { zh: "41-50岁", en: "41–50" },
  "50+": { zh: "50岁以上", en: "Over 50" },
};

export const ARTIST_SCENES = ["drama", "live", "ad", "stream"] as const;
export type ArtistScene = (typeof ARTIST_SCENES)[number];
export const SCENE_LABEL: Record<ArtistScene, L10n> = {
  drama: { zh: "AI短剧", en: "AI drama" },
  live: { zh: "实拍短剧", en: "Live-action drama" },
  ad: { zh: "商业广告", en: "Commercials" },
  stream: { zh: "AI直播", en: "AI livestream" },
};

export type Gender = "male" | "female";

export type Artist = {
  id: string;
  name: L10n;
  age: AgeRange;
  gender: Gender;
  scenes: ArtistScene[];
  hue: number;
};

const SURNAMES: L10n[] = [
  { zh: "林", en: "Lin" },
  { zh: "周", en: "Zhou" },
  { zh: "陈", en: "Chen" },
  { zh: "苏", en: "Su" },
  { zh: "沈", en: "Shen" },
  { zh: "顾", en: "Gu" },
  { zh: "江", en: "Jiang" },
  { zh: "许", en: "Xu" },
];
const GIVEN_F: L10n[] = [
  { zh: "晓雯", en: "Xiaowen" },
  { zh: "语嫣", en: "Yuyan" },
  { zh: "清禾", en: "Qinghe" },
  { zh: "若溪", en: "Ruoxi" },
  { zh: "安宁", en: "Anning" },
  { zh: "梓涵", en: "Zihan" },
];
const GIVEN_M: L10n[] = [
  { zh: "子衡", en: "Ziheng" },
  { zh: "景川", en: "Jingchuan" },
  { zh: "亦辰", en: "Yichen" },
  { zh: "明哲", en: "Mingzhe" },
  { zh: "沐风", en: "Mufeng" },
  { zh: "嘉树", en: "Jiashu" },
];

export const ARTISTS: Artist[] = Array.from({ length: 30 }, (_, i) => {
  const h = hashOf(`artist:${i}`);
  const gender: Gender = i % 2 === 0 ? "female" : "male";
  const given = (gender === "female" ? GIVEN_F : GIVEN_M)[(h >>> 4) % 6];
  const surname = SURNAMES[(h >>> 9) % SURNAMES.length];
  const first = ARTIST_SCENES[(h >>> 13) % ARTIST_SCENES.length];
  const second = ARTIST_SCENES[(h >>> 17) % ARTIST_SCENES.length];
  return {
    id: `artist-${i}`,
    name: { zh: `${surname.zh}${given.zh}`, en: `${given.en} ${surname.en}` },
    age: AGE_RANGES[(h >>> 21) % AGE_RANGES.length],
    gender,
    scenes: first === second ? [first] : [first, second],
    hue: h % 360,
  };
});
