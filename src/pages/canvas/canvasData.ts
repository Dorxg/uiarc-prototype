export type CanvasNodeKind = "script" | "character" | "image" | "video" | "audio";

export interface CanvasNode {
  id: string;
  kind: CanvasNodeKind;
  title: string;
  x: number;
  y: number;
  width: number;
  prompt: string;
  model: string;
  ratio?: "16:9" | "9:16" | "1:1";
  duration?: string;
  preview?: string;
  status: "idle" | "running" | "done";
  meta?: string;
}

export interface CanvasEdge {
  id: string;
  from: string;
  to: string;
}

export interface CanvasTemplate {
  id: string;
  name: { zh: string; en: string };
  desc: { zh: string; en: string };
  tag: { zh: string; en: string };
  category: "short-film" | "commercial" | "character" | "comic" | "visual";
  cover: string;
  author?: string;
  uses?: string;
  updatedAt?: { zh: string; en: string };
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

export interface UserCanvasItem {
  id: string;
  templateId: string;
  name: { zh: string; en: string };
  project: { zh: string; en: string };
  desc: { zh: string; en: string };
  tag: { zh: string; en: string };
  ownership: "mine" | "joined";
  visibility: "public" | "private" | "team";
  allowApply: boolean;
  nodesCount: number;
  updatedAt: { zh: string; en: string };
  cover: string;
  collaborators?: string[];
}

export const NODE_KIND_META: Record<
  CanvasNodeKind,
  {
    label: { zh: string; en: string };
    accent: string;
    defaultModel: string;
    models: string[];
  }
> = {
  script: {
    label: { zh: "剧本 / 提示词", en: "Script / Prompt" },
    accent: "#a78bfa",
    defaultModel: "Agent 导演编剧",
    models: ["Agent 导演编剧", "DeepSeek-R1", "Claude 4.5"],
  },
  character: {
    label: { zh: "角色参考", en: "Character Ref" },
    accent: "#38bdf8",
    defaultModel: "一致性锁脸 v2",
    models: ["一致性锁脸 v2", "全能参考 Pro", "多视图三视"],
  },
  image: {
    label: { zh: "图像生成", en: "Image Gen" },
    accent: "#cbe86b",
    defaultModel: "Seedream 3.5",
    models: ["Seedream 3.5", "Flux Pro 1.1", "Midjourney v7"],
  },
  video: {
    label: { zh: "视频生成", en: "Video Gen" },
    accent: "#f59e0b",
    defaultModel: "Seedance 2.5 Flash",
    models: ["Seedance 2.5 Flash", "Kling 4.5 Preview", "Happy Wan"],
  },
  audio: {
    label: { zh: "音频配乐", en: "Audio / BGM" },
    accent: "#f472b6",
    defaultModel: "Seed Audio 1.5",
    models: ["Seed Audio 1.5", "人声对白克隆", "环境音效生成"],
  },
};

const cosmos = (id: string) => `https://cdn.cosmos.so/${id}?format=jpeg&w=800`;

export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  {
    id: "short-film",
    name: { zh: "AI 短片分镜流", en: "AI Short Film Flow" },
    desc: { zh: "剧本拆解 → 角色锁定 → 分镜出图 → 图生视频 → 配乐合成", en: "Script → Character → Keyframe → Video → Audio" },
    tag: { zh: "短片分镜", en: "Short Film" },
    category: "short-film",
    author: "跳跃官方工作流",
    uses: "2.8k",
    cover: cosmos("0827d2f6-19b1-42d0-bf01-f64b17912dae"),
    updatedAt: { zh: "10 分钟前", en: "10m ago" },
    nodes: [
      {
        id: "n-script",
        kind: "script",
        title: "第一幕 · 雨夜天台",
        x: 72,
        y: 120,
        width: 268,
        prompt: "霓虹雨夜，赛博朋克风格的天台边缘。穿黑色风衣的少女回头望向镜头，雨水顺着透明雨伞滴落，远处全息广告牌泛着冷蓝与琥珀光。",
        model: "Agent 导演编剧",
        status: "done",
        meta: "3 镜头 · 15s",
      },
      {
        id: "n-char",
        kind: "character",
        title: "女主 · 林知夏（定妆）",
        x: 72,
        y: 380,
        width: 268,
        prompt: "22 岁东亚少女，齐肩黑发微湿，琥珀色瞳孔，oversize 黑色机能风衣，胶片颗粒质感。",
        model: "一致性锁脸 v2",
        ratio: "1:1",
        preview: cosmos("00134821-1287-4092-9b8e-046557caaff8"),
        status: "done",
        meta: "权重 0.85",
      },
      {
        id: "n-img-1",
        kind: "image",
        title: "分镜 01 · 中景回眸",
        x: 430,
        y: 96,
        width: 280,
        prompt: "电影感 35mm 镜头，雨夜天台，浅景深，冷暖对比光，主角手持透明雨伞微微侧身回眸，雨滴在空中定格。",
        model: "Seedream 3.5",
        ratio: "16:9",
        preview: cosmos("07f7b7c6-1f60-41d3-9a5d-6da42ca5f290"),
        status: "done",
        meta: "2048×1152",
      },
      {
        id: "n-img-2",
        kind: "image",
        title: "分镜 02 · 远景城市",
        x: 430,
        y: 392,
        width: 280,
        prompt: "广角俯拍赛博城市雨夜天际线，霓虹倒映在积水天台，主角背影孤独矗立。",
        model: "Seedream 3.5",
        ratio: "16:9",
        preview: cosmos("0ea34e52-91f7-4964-a1fd-6e2fb4626a10"),
        status: "done",
        meta: "2048×1152",
      },
      {
        id: "n-vid-1",
        kind: "video",
        title: "成片镜头 01 · 缓慢推镜",
        x: 808,
        y: 156,
        width: 296,
        prompt: "缓慢向前推进，雨滴滑落伞面，发丝随夜风轻拂，霓虹光斑轻微呼吸闪烁。",
        model: "Seedance 2.5 Flash",
        ratio: "16:9",
        duration: "5.0s",
        preview: cosmos("1134f112-eea6-482b-a018-a15fd8fbceaa"),
        status: "done",
        meta: "1080p · 24fps",
      },
      {
        id: "n-audio",
        kind: "audio",
        title: "雨声 + 合成器氛围铺底",
        x: 808,
        y: 454,
        width: 296,
        prompt: "细腻夜雨环境声叠加低频温暖模拟合成器铺底，节奏缓慢克制，15 秒无缝循环。",
        model: "Seed Audio 1.5",
        duration: "15.0s",
        status: "done",
        meta: "48kHz Stereo",
      },
    ],
    edges: [
      { id: "e-1", from: "n-script", to: "n-img-1" },
      { id: "e-2", from: "n-script", to: "n-img-2" },
      { id: "e-3", from: "n-char", to: "n-img-1" },
      { id: "e-4", from: "n-img-1", to: "n-vid-1" },
      { id: "e-5", from: "n-img-2", to: "n-vid-1" },
      { id: "e-6", from: "n-vid-1", to: "n-audio" },
    ],
  },
  {
    id: "product-ad",
    name: { zh: "品牌视觉大片", en: "Brand Visual Campaign" },
    desc: { zh: "卖点脚本 → 主视觉海报 → 动态展示视频", en: "Copy → Hero Visual → Motion Clip" },
    tag: { zh: "商业广告", en: "Commercial" },
    category: "commercial",
    author: "商业视效组",
    uses: "1.9k",
    cover: cosmos("13a7b675-3afc-4d0a-9b63-0f34941de73e"),
    updatedAt: { zh: "2 小时前", en: "2h ago" },
    nodes: [
      {
        id: "p-script",
        kind: "script",
        title: "品牌 Brief · 极简香氛",
        x: 90,
        y: 190,
        width: 270,
        prompt: "深邃黑曜石桌面，一束斜射晨光穿过琥珀色玻璃香水瓶，水雾缓慢升腾，高级极简摄影。",
        model: "Agent 导演编剧",
        status: "done",
        meta: "TVC 10s",
      },
      {
        id: "p-img",
        kind: "image",
        title: "主视觉 KV · 晨光折射",
        x: 450,
        y: 150,
        width: 288,
        prompt: "商业产品静物摄影，琥珀玻璃瓶身折射金色焦散光影，黑曜石台面微湿反光，8K 细节。",
        model: "Flux Pro 1.1",
        ratio: "16:9",
        preview: cosmos("13a7b675-3afc-4d0a-9b63-0f34941de73e"),
        status: "done",
        meta: "2048×1152",
      },
      {
        id: "p-vid",
        kind: "video",
        title: "动态展示 · 环绕运镜",
        x: 830,
        y: 150,
        width: 296,
        prompt: "镜头 15 度缓慢环绕瓶身，光斑在桌面缓缓移动，细密水雾在逆光中飘散。",
        model: "Kling 4.5 Preview",
        ratio: "16:9",
        duration: "5.0s",
        preview: cosmos("127f6c6b-e517-4351-8ff9-67780c68d7e9"),
        status: "done",
        meta: "1080p · 30fps",
      },
    ],
    edges: [
      { id: "pe-1", from: "p-script", to: "p-img" },
      { id: "pe-2", from: "p-img", to: "p-vid" },
    ],
  },
  {
    id: "character-sheet",
    name: { zh: "角色三视图与一致性", en: "Character Turnaround" },
    desc: { zh: "设定描述 → 正/侧/背三视图 → 多场景一致性复用", en: "Bio → 3-View Sheet → Multi-Scene Reuse" },
    tag: { zh: "角色设定", en: "Character" },
    category: "character",
    author: "旧梦留声机",
    uses: "3.4k",
    cover: cosmos("37918a16-047c-4533-993b-a80716f36ea6"),
    updatedAt: { zh: "昨天", en: "Yesterday" },
    nodes: [
      {
        id: "c-script",
        kind: "script",
        title: "角色设定 · 国风侠客",
        x: 80,
        y: 180,
        width: 268,
        prompt: "青年剑客，玄色暗纹长衫，竹笠轻垂，腰间佩玉，电影级写实渲染。",
        model: "Agent 导演编剧",
        status: "done",
        meta: "设定卡",
      },
      {
        id: "c-ref",
        kind: "character",
        title: "标准三视图定稿",
        x: 430,
        y: 150,
        width: 280,
        prompt: "正视图、侧视图、背视图三视图设定，统一中性棚拍光，服装纹样保持一致。",
        model: "多视图三视",
        ratio: "16:9",
        preview: cosmos("25ab071e-3804-473b-9b26-7031852a5874"),
        status: "done",
        meta: "锁定 ID",
      },
      {
        id: "c-scene",
        kind: "image",
        title: "竹林雨战 · 场景复用",
        x: 800,
        y: 150,
        width: 288,
        prompt: "引用定稿角色，置身翠绿竹林细雨中，逆光雾气，电影宽银幕构图。",
        model: "Seedream 3.5",
        ratio: "16:9",
        preview: cosmos("0bf9dbb4-35ef-4a47-8658-c100605b8151"),
        status: "done",
        meta: "2048×1152",
      },
    ],
    edges: [
      { id: "ce-1", from: "c-script", to: "c-ref" },
      { id: "ce-2", from: "c-ref", to: "c-scene" },
    ],
  },
  {
    id: "comic-drama",
    name: { zh: "古风漫剧多格分镜", en: "Comic Drama Storyboard" },
    desc: { zh: "对白脚本 → 风格锁定 → 九宫格分镜 → 动态配音口型", en: "Dialogue → Style Lock → Multi-Panel → Lip-sync" },
    tag: { zh: "漫剧分镜", en: "Comic" },
    category: "comic",
    author: "修仙漫剧馆",
    uses: "1.6k",
    cover: cosmos("fea7779a-6b53-488f-9a78-829e209ca804"),
    updatedAt: { zh: "3 天前", en: "3d ago" },
    nodes: [
      {
        id: "cm-script",
        kind: "script",
        title: "漫剧第 01 话 · 山门夜雨",
        x: 80,
        y: 170,
        width: 268,
        prompt: "冷峻古风暗调，长剑出鞘寒光划破夜雨，对话节奏紧凑。",
        model: "Agent 导演编剧",
        status: "done",
        meta: "6 分镜",
      },
      {
        id: "cm-img",
        kind: "image",
        title: "关键分镜 · 剑影回廊",
        x: 430,
        y: 150,
        width: 280,
        prompt: "国风水墨电影质感，琥珀灯笼光映照雨幕回廊，强烈明暗对比。",
        model: "Seedream 3.5",
        ratio: "9:16",
        preview: cosmos("fea7779a-6b53-488f-9a78-829e209ca804"),
        status: "done",
        meta: "1080×1920",
      },
      {
        id: "cm-vid",
        kind: "video",
        title: "动态运镜 + 旁白合成",
        x: 800,
        y: 150,
        width: 290,
        prompt: "慢推镜头配合雨水粒子与人物微动，自动对齐配音节奏。",
        model: "Seedance 2.5 Flash",
        ratio: "9:16",
        duration: "6.0s",
        preview: cosmos("9b5fc612-66f4-4030-807b-85e5f9f3dc15"),
        status: "done",
        meta: "1080p · 24fps",
      },
    ],
    edges: [
      { id: "cme-1", from: "cm-script", to: "cm-img" },
      { id: "cme-2", from: "cm-img", to: "cm-vid" },
    ],
  },
  {
    id: "visual-keyframe",
    name: { zh: "暗调光影概念视觉", en: "Dark Minimal Concept Visual" },
    desc: { zh: "情绪板参考 → 空间光影布光 → 多视角延展", en: "Moodboard → Studio Lighting → Multi-Angle" },
    tag: { zh: "视觉设计", en: "Visual" },
    category: "visual",
    author: "跳跃视觉实验室",
    uses: "940",
    cover: cosmos("2a6070f8-400a-465d-9fc9-47a6d76fabea"),
    updatedAt: { zh: "5 天前", en: "5d ago" },
    nodes: [
      {
        id: "v-script",
        kind: "script",
        title: "空间布光设定",
        x: 80,
        y: 170,
        width: 268,
        prompt: "极简暗室，一道垂直冷白光柱切开空间，微弱雾气漫反射。",
        model: "Agent 导演编剧",
        status: "done",
        meta: "光影参考",
      },
      {
        id: "v-img",
        kind: "image",
        title: "主光影概念图",
        x: 440,
        y: 150,
        width: 288,
        prompt: "极简建筑摄影，纯黑暗部，锐利几何光束，中画幅颗粒质感。",
        model: "Flux Pro 1.1",
        ratio: "16:9",
        preview: cosmos("2a6070f8-400a-465d-9fc9-47a6d76fabea"),
        status: "done",
        meta: "2048×1152",
      },
    ],
    edges: [{ id: "ve-1", from: "v-script", to: "v-img" }],
  },
  {
    id: "tvc-loop",
    name: { zh: "15 秒商品开箱循环视频", en: "15s Product Unboxing Loop" },
    desc: { zh: "商品图去背 → 棚拍光影重打 → 丝滑转场成片", en: "Cutout → Relight → Smooth Loop Video" },
    tag: { zh: "商业广告", en: "Commercial" },
    category: "commercial",
    author: "营销工坊精选",
    uses: "2.1k",
    cover: cosmos("9c860abf-1256-4970-b48a-fee3ca4dcb39"),
    updatedAt: { zh: "1 周前", en: "1w ago" },
    nodes: [
      {
        id: "t-script",
        kind: "script",
        title: "卖点分镜脚本",
        x: 80,
        y: 170,
        width: 268,
        prompt: "15 秒三段式开箱节奏：暗场轮廓光 → 细节特写 → 品牌定版。",
        model: "Agent 导演编剧",
        status: "done",
        meta: "3 镜头 · 15s",
      },
      {
        id: "t-img",
        kind: "image",
        title: "棚拍主视觉重打光",
        x: 440,
        y: 150,
        width: 288,
        prompt: "暗调极简工业风棚拍，顶光勾勒金属边缘，干净高级。",
        model: "Seedream 3.5",
        ratio: "16:9",
        preview: cosmos("9c860abf-1256-4970-b48a-fee3ca4dcb39"),
        status: "done",
        meta: "2048×1152",
      },
      {
        id: "t-vid",
        kind: "video",
        title: "无缝循环动态成片",
        x: 810,
        y: 150,
        width: 290,
        prompt: "镜头平稳推进后缓慢旋转定格，光影呼吸感过渡。",
        model: "Happy Wan",
        ratio: "16:9",
        duration: "5.0s",
        preview: cosmos("01a11edd-3196-75ef-8fa4-9caceef8c9b2"),
        status: "done",
        meta: "1080p · 30fps",
      },
    ],
    edges: [
      { id: "te-1", from: "t-script", to: "t-img" },
      { id: "te-2", from: "t-img", to: "t-vid" },
    ],
  },
];

export const INITIAL_USER_CANVASES: UserCanvasItem[] = [
  {
    id: "short-film",
    templateId: "short-film",
    name: { zh: "都市情感短剧 · 第 1 集分镜画布", en: "Urban Drama · Ep.01 Storyboard" },
    project: { zh: "都市情感短剧", en: "Urban Romance Drama" },
    desc: { zh: "雨夜天台重逢戏，含 6 个联动节点与音画预览", en: "Rainy rooftop scene with 6 linked nodes" },
    tag: { zh: "短片分镜", en: "Short Film" },
    ownership: "mine",
    visibility: "team",
    allowApply: true,
    nodesCount: 6,
    updatedAt: { zh: "10 分钟前", en: "10m ago" },
    cover: cosmos("0827d2f6-19b1-42d0-bf01-f64b17912dae"),
  },
  {
    id: "product-ad",
    templateId: "product-ad",
    name: { zh: "极简香氛 TVC · 品牌视觉大片", en: "Minimal Fragrance TVC" },
    project: { zh: "15 秒产品开箱", en: "15s Product Unboxing" },
    desc: { zh: "卖点脚本 → 黑曜石棚拍 KV → 环绕动态成片", en: "Brief → Studio KV → Orbit Motion" },
    tag: { zh: "商业广告", en: "Commercial" },
    ownership: "mine",
    visibility: "public",
    allowApply: true,
    nodesCount: 3,
    updatedAt: { zh: "2 小时前", en: "2h ago" },
    cover: cosmos("13a7b675-3afc-4d0a-9b63-0f34941de73e"),
  },
  {
    id: "character-sheet",
    templateId: "character-sheet",
    name: { zh: "国风转绘实验 · 主角三视图", en: "Ink Redraw · Character Sheet" },
    project: { zh: "国风转绘实验", en: "Ink Redraw Lab" },
    desc: { zh: "青年剑客正/侧/背三视图锁定与竹林场景测试", en: "3-view turnaround and bamboo forest test" },
    tag: { zh: "角色设定", en: "Character" },
    ownership: "mine",
    visibility: "private",
    allowApply: false,
    nodesCount: 3,
    updatedAt: { zh: "昨天", en: "Yesterday" },
    cover: cosmos("37918a16-047c-4533-993b-a80716f36ea6"),
  },
  {
    id: "night-walker-board",
    templateId: "visual-keyframe",
    name: { zh: "夜行者 · 先导片暗调布光板", en: "Night Walker · Lighting Board" },
    project: { zh: "夜行者", en: "Night Walker" },
    desc: { zh: "与美术指导协作的 12 张情绪光影参考与镜头推演", en: "Collaborative lighting & moodboard with art dir." },
    tag: { zh: "视觉设计", en: "Visual" },
    ownership: "joined",
    visibility: "team",
    allowApply: true,
    nodesCount: 8,
    updatedAt: { zh: "3 小时前", en: "3h ago" },
    cover: cosmos("616ad42d-827f-47c3-b2ec-21d6e0ba9584"),
    collaborators: ["林导", "旧梦留声机"],
  },
  {
    id: "comic-ep2",
    templateId: "comic-drama",
    name: { zh: "古风悬疑漫剧 · 第 2 话分镜协作", en: "Ancient Mystery Comic · Ep.02" },
    project: { zh: "古风悬疑漫剧", en: "Ancient Mystery Comic" },
    desc: { zh: "团队共用角色锁脸节点，批量生成 9:16 竖屏镜头", en: "Shared character lock for 9:16 comic panels" },
    tag: { zh: "漫剧分镜", en: "Comic" },
    ownership: "joined",
    visibility: "team",
    allowApply: false,
    nodesCount: 9,
    updatedAt: { zh: "昨天", en: "Yesterday" },
    cover: cosmos("fea7779a-6b53-488f-9a78-829e209ca804"),
    collaborators: ["修仙漫剧馆", "沧寻"],
  },
];
