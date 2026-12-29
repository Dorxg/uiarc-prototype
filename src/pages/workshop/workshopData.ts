export type LangText = { zh: string; en: string };

export type WorkshopProject = {
  id: string;
  name: LangText;
  project: LangText;
  updatedAt: LangText;
  cover: string;
  href: string;
};

export type WorkshopPoster = {
  id: string;
  title: string;
  badge: LangText;
  genre: LangText;
  cover: string;
  href: string;
};

export type HotFeature = {
  id: string;
  title: LangText;
  cover: string;
  href: string;
};

export const WORKSHOP_PROJECTS: WorkshopProject[] = [
  {
    id: "p1",
    name: { zh: "都市情感 · 第 1 季", en: "City Romance S1" },
    project: { zh: "默认项目", en: "Default project" },
    updatedAt: { zh: "2 小时前", en: "2h ago" },
    cover: "/assets/home-v4/feat-drama-v5.jpg",
    href: "/film",
  },
  {
    id: "p2",
    name: { zh: "品牌香水 TVC", en: "Perfume TVC" },
    project: { zh: "营销组", en: "Marketing" },
    updatedAt: { zh: "昨天", en: "Yesterday" },
    cover: "/assets/login/thumbs/premiere.jpg",
    href: "/marketing",
  },
  {
    id: "p3",
    name: { zh: "未命名画布", en: "Untitled canvas" },
    project: { zh: "默认项目", en: "Default project" },
    updatedAt: { zh: "刚刚", en: "Just now" },
    cover: "/assets/home-v4/feat-canvas.jpg",
    href: "/canvas/new",
  },
  {
    id: "p4",
    name: { zh: "重生复仇大纲", en: "Revenge outline" },
    project: { zh: "剧本组", en: "Scripts" },
    updatedAt: { zh: "3 天前", en: "3d ago" },
    cover: "/assets/home-v4/feat-script.jpg",
    href: "/script",
  },
];

export const HOT_FEATURES: HotFeature[] = [
  {
    id: "hf1",
    title: { zh: "全能参考生视频", en: "Multi-ref video" },
    cover: "/assets/home/acts/model-seedance-zh.jpg",
    href: "/canvas/new",
  },
  {
    id: "hf2",
    title: { zh: "角色三视图", en: "Character turnaround" },
    cover: "/assets/login/thumbs/red-coat.jpg",
    href: "/canvas/new",
  },
  {
    id: "hf3",
    title: { zh: "720° 全景图", en: "720° panorama" },
    cover: "/assets/login/thumbs/rooftop.jpg",
    href: "/canvas/new",
  },
  {
    id: "hf4",
    title: { zh: "调度台构图", en: "Director stage" },
    cover: "/assets/login/thumbs/set.jpg",
    href: "/canvas/new",
  },
  {
    id: "hf5",
    title: { zh: "分镜批量出图", en: "Batch storyboard" },
    cover: "/assets/home/acts/feature-storyboard-zh.jpg",
    href: "/canvas/new",
  },
];

export const DRAMA_FILTERS = [
  { id: "all", label: { zh: "全部", en: "All" } },
  { id: "cn", label: { zh: "国内精选", en: "Domestic" } },
  { id: "os", label: { zh: "国外精选", en: "Overseas" } },
  { id: "rise", label: { zh: "逆袭爽剧", en: "Rise" } },
  { id: "rich", label: { zh: "都市豪门", en: "Tycoon" } },
  { id: "angst", label: { zh: "虐恋情仇", en: "Angst" } },
  { id: "period", label: { zh: "古装古风", en: "Period" } },
  { id: "revenge", label: { zh: "重生复仇", en: "Revenge" } },
] as const;

export const DRAMA_POSTERS: WorkshopPoster[] = [
  {
    id: "d1",
    title: "One Move God Mode",
    badge: { zh: "全站头部爆剧", en: "Top hit" },
    genre: { zh: "男频玄幻·逆袭", en: "Fantasy · Rise" },
    cover: "/assets/login/thumbs/theater.jpg",
    href: "/film",
  },
  {
    id: "d2",
    title: "False Weakling, True Power",
    badge: { zh: "全站头部爆剧", en: "Top hit" },
    genre: { zh: "男频爽剧·复仇", en: "Action · Revenge" },
    cover: "/assets/login/thumbs/rain-man.jpg",
    href: "/film",
  },
  {
    id: "d3",
    title: "Farewell, Mrs. Hart",
    badge: { zh: "年度黑马爆作", en: "Dark horse" },
    genre: { zh: "女频虐恋·后悔", en: "Romance · Angst" },
    cover: "/assets/login/thumbs/red-coat-v.jpg",
    href: "/film",
  },
  {
    id: "d4",
    title: "The Wolfless Carpenter",
    badge: { zh: "全站头部爆剧", en: "Top hit" },
    genre: { zh: "男频逆袭·狼人", en: "Werewolf · Rise" },
    cover: "/assets/login/thumbs/train.jpg",
    href: "/film",
  },
  {
    id: "d5",
    title: "Above the Galaxy",
    badge: { zh: "垂类头部热剧", en: "Category hit" },
    genre: { zh: "科幻机甲·逆袭", en: "Sci-fi · Mecha" },
    cover: "/assets/login/thumbs/set.jpg",
    href: "/film",
  },
];

export const SCRIPT_MODES = [
  {
    id: "fission",
    title: { zh: "剧本裂变", en: "Script fission" },
    desc: {
      zh: "上传对标剧本，五步完成国内或出海改编。",
      en: "Upload a reference script and adapt in five steps.",
    },
  },
  {
    id: "novel",
    title: { zh: "小说改编", en: "Novel adapt" },
    desc: {
      zh: "把小说整理成可拍短剧或解说剧正文。",
      en: "Turn a novel into shootable short-drama scripts.",
    },
  },
  {
    id: "original",
    title: { zh: "剧本原创", en: "Original script" },
    desc: {
      zh: "从一句话创意走到选题、人物、大纲与正文。",
      en: "From one idea to topic, cast, outline and episodes.",
    },
  },
] as const;

export const SCRIPT_TOOLS = [
  {
    id: "breakdown",
    title: { zh: "视频拉片", en: "Video breakdown" },
    desc: { zh: "把成片转成按集整理的剧本。", en: "Convert videos into episode scripts." },
  },
  {
    id: "score",
    title: { zh: "剧本评分", en: "Script scoring" },
    desc: { zh: "多维度专业评分，定位可改空间。", en: "Multi-axis scoring to spot rewrites." },
  },
  {
    id: "orders",
    title: { zh: "接单广场", en: "Order plaza" },
    desc: { zh: "浏览制片需求，沟通版权合作。", en: "Browse producer briefs and rights deals." },
    href: "/#feed-order-plaza",
  },
] as const;

export const MARKETING_MODES = [
  {
    id: "agent",
    title: { zh: "Agent 模式", en: "Agent mode" },
    desc: { zh: "自然对话推进选题、资产、分镜到成片。", en: "Chat through concept to final cut." },
  },
  {
    id: "clone",
    title: { zh: "视频复刻", en: "Video clone" },
    desc: { zh: "上传视频或粘贴链接，做复刻与二创。", en: "Clone or remix from a video or link." },
  },
  {
    id: "template",
    title: { zh: "模版套用", en: "Templates" },
    desc: { zh: "替换参考图与提示词，一键做同款。", en: "Swap refs and prompts for same-style ads." },
  },
] as const;

export const CANVAS_WORKSHOP_FILTERS = [
  { id: "all", label: { zh: "全部", en: "All" } },
  { id: "storyboard", label: { zh: "短片分镜", en: "Storyboard" } },
  { id: "ad", label: { zh: "商业广告", en: "Ads" } },
  { id: "cast", label: { zh: "角色设定", en: "Cast" } },
  { id: "comic", label: { zh: "漫剧分镜", en: "Comic" } },
  { id: "visual", label: { zh: "视觉设计", en: "Visual" } },
] as const;
