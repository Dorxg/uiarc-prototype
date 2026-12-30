import { COURSE_DRAFTS } from "./academyDrafts";

// Content for the academy pages. Names, titles and bios are real creator copy, so they stay in Chinese in both languages.
const ASSET = `${import.meta.env.BASE_URL}assets/academy/`;

export const academyImg = (id: string) => (/^https?:\/\//.test(id) ? id : `${ASSET}${id}.jpg`);
export const HERO_VIDEO = "https://cdn.recent.design/items/iiqopp1/0/1920x1080.mp4";
export const HERO_POSTER = "https://cdn.recent.design/items/iiqopp1/0/poster/1200.webp";
export const OLD_DREAM_AVATAR = `${ASSET}mentor-old-dream.jpg`;
export const mentorPhoto = (name: string) => (name === "旧梦留声机" ? OLD_DREAM_AVATAR : undefined);
export const RECRUIT_QR = `${ASSET}recruit-qr.png`;
export const HERO_LAUREL = `${ASSET}laurel.png`;

export interface Mentor {
  name: string;
  fansWan: number;
  bio: string;
  avatar: string;
  topic: string;
  quote: string;
  role: string;
  tagLine: string;
}
export const MENTORS: Mentor[] = [
  {
    name: "旧梦留声机",
    fansWan: 112,
    bio: "央视新闻共创博主 · 5691万获赞，112万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a22b46c1ed7694bc2b997a981125d6.jpeg",
    topic: "5691万获赞，112万粉丝",
    quote: "央视新闻共创博主",
    role: "央视新闻共创博主",
    tagLine: "央视新闻共创博主",
  },
  {
    name: "鼠鼠巴啦啦",
    fansWan: 43.9,
    bio: "跳跃视界签约导演 · 255万获赞，43.9万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a22b48b3b27009a0afeea8cff6e5b2.jpeg",
    topic: "255万获赞，43.9万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "林小晚呀",
    fansWan: 585,
    bio: "跳跃视界签约导演 · 8026万获赞，585万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f34b04577b38ba36ff7679f58b4.png",
    topic: "8026万获赞，585万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "致命心动",
    fansWan: 384,
    bio: "跳跃视界签约导演 · 5049万获赞，384万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f4715be71c1a8929809b7bb5210.jpg",
    topic: "5049万获赞，384万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "地球Online（抢修版）",
    fansWan: 322,
    bio: "跳跃视界签约导演 · 3222万获赞，322万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f56220270dcacba1d5fc642c927.jpg",
    topic: "3222万获赞，322万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "神人整活局",
    fansWan: 256,
    bio: "跳跃视界签约导演 · 3739万获赞，256万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f5b304675d5a615662d778510a8.jpg",
    topic: "3739万获赞，256万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "咪的妙脆角",
    fansWan: 288,
    bio: "跳跃视界签约导演 · 6781万获赞，288万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f5e3c4b77acab5105d0a455129c.jpg",
    topic: "6781万获赞，288万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "暴富一家人",
    fansWan: 218,
    bio: "跳跃视界签约导演 · 4997万获赞，218万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f61a9917261a93c6ae7c7501445.jpg",
    topic: "4997万获赞，218万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "ta的世界",
    fansWan: 156,
    bio: "跳跃视界签约导演 · 3572万获赞，156万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f73b48c725c86fe5f6329af15a2.jpg",
    topic: "3572万获赞，156万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "B面人生",
    fansWan: 140,
    bio: "跳跃视界签约导演 · 3504万获赞，140万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f78148172a2b04bc8d352da02e8.jpg",
    topic: "3504万获赞，140万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "嘉豪幻想局",
    fansWan: 130,
    bio: "跳跃视界签约导演 · 2738万获赞，130万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f79dfce705aa2d976efd4845e0a.jpg",
    topic: "2738万获赞，130万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "是呆宝呀",
    fansWan: 125,
    bio: "跳跃视界签约导演 · 2458万获赞，125万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f7b93847282b6285555174ff985.jpg",
    topic: "2458万获赞，125万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "超级AI大厨",
    fansWan: 120,
    bio: "跳跃视界签约导演 · 3459万获赞，120万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f7e61a7708a8ee0d0b778419d06.jpg",
    topic: "3459万获赞，120万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "吃个蛋卷吧",
    fansWan: 177,
    bio: "跳跃视界签约导演 · 3958万获赞，177万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f7fac4876c58ba2b90cb127913d.jpg",
    topic: "3958万获赞，177万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "姜小沅",
    fansWan: 189,
    bio: "跳跃视界签约导演 · 2023万获赞，189万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f82a22670d1ae7bdefe49b2fa9c.jpg",
    topic: "2023万获赞，189万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "李拜三",
    fansWan: 98,
    bio: "跳跃视界签约导演 · 803万获赞，98万粉丝。",
    avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f879c75767788c8930bf7e36b8c.jpg",
    topic: "803万获赞，98万粉丝",
    quote: "跳跃视界签约导演",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
];
/** Share-page hot courses under the hero (member-offer card structure). */
export interface HotCourse {
  title: string;
  desc: string;
  cover: string;
  hrefGroup: "activity" | "featured";
  hrefIndex: number;
  sold: number;
  priceWas: string;
}
export const HOT_COURSES: HotCourse[] = [
  {
    title: "AIGC 创作大赛 · 赛事训练营",
    desc: "以赛代练，完整走一遍从选题、生成到成片的全流程，优秀作品直通赛事评审与流量扶持。",
    cover: "activity-0",
    hrefGroup: "activity",
    hrefIndex: 0,
    sold: 8642,
    priceWas: "¥199",
  },
  {
    title: "AIGC 训练营 · 大师直播课",
    desc: "导师直播带练，从基础操作到生图生视频全覆盖，现场拆解学员作品、即时答疑。",
    cover: "activity-1",
    hrefGroup: "activity",
    hrefIndex: 1,
    sold: 6128,
    priceWas: "¥199",
  },
  {
    title: "AI 短剧爆款 · 导演实战营",
    desc: "从剧本钩子、分镜调度到角色一致性控制，完整拆解千万播放量 AI 短剧工业化流程。",
    cover: "activity-2",
    hrefGroup: "featured",
    hrefIndex: 0,
    sold: 4890,
    priceWas: "¥299",
  },
];

/** Paid course products at the top of the academy page. */
export interface CourseProduct {
  title: string;
  kind: string;
  /** Two lines set over the cover. */
  headline: [string, string];
  points: string[];
  quote: string;
  priceFrom: number;
  priceMeta: string;
  badge: string;
  cover: string;
}
export const COURSE_PRODUCTS: CourseProduct[] = [
  {
    title: "短视频课程",
    kind: "AI 短视频通识课",
    headline: ["40 秒短视频", "制作全流程"],
    points: ["含 69 元月卡会员", "《海王》3 亿播放爆款拆解", "纯录播随时学"],
    quote: "适合 0 基础小白，一堂课教会你 AI 创作视频",
    priceFrom: 99,
    priceMeta: "随时学 · 含 69 元月卡",
    badge: "新课上线",
    cover: "hero-poster",
  },
  // 价格为占位，待运营确认。
  {
    title: "短剧课程",
    kind: "AI 短剧编剧课",
    headline: ["爆款短剧", "剧本到成片"],
    points: ["8 节短剧编剧课", "资深主编逐稿反馈", "内部投稿通道"],
    quote: "从剧本到成片，跟着资深主编写出能拍的爆款短剧",
    priceFrom: 199,
    priceMeta: "8 节课 · 含投稿通道",
    badge: "热门报名中",
    cover: "6fa081cc0d",
  },
  {
    title: "精英班",
    kind: "AIGC 导演实战课",
    headline: ["AIGC 导演", "实战精英班"],
    points: ["三门导演实战课", "声音 · 画面 · 配乐", "共 34 节"],
    quote: "声音 · 画面 · 配乐三线并进，34 节带你拍出成片",
    priceFrom: 299,
    priceMeta: "共 34 节 · 二期招生",
    badge: "二期招生",
    cover: "7a2cf95927",
  },
];

/** 学院首页AI成长集训营：短视频三阶学习路径，对应下方三个训练营. */
export const LADDER_PATH: { title: string; desc: string }[] = [
  { title: "新手必学训练营", desc: "适合 0 基础小白，一堂课教会你 AI 创作视频" },
  { title: "AI 进阶集训营", desc: "适合掌握一定 AI 创作技能的学员" },
  { title: "AI 创作流量精英班", desc: "解决账号定位、流量玩法、爆款运营" },
];

export interface StageCamp {
  title: string;
  desc: string;
  videoTitle: string;
  videoDesc: string;
  cover: string;
  sold: number;
  /** 未公布时留空，卡片显示「价格待定」. */
  price?: string;
  priceMeta?: string;
  hrefGroup: "activity" | "featured";
  hrefIndex: number;
}

export const STAGE_CAMPS: Record<"short" | "drama", StageCamp[]> = {
  short: [
    {
      title: "新手必学训练营",
      desc: "适合 0 基础小白，一堂课教会你 AI 创作视频",
      videoTitle: "新手必学训练营 · 2 天实战",
      videoDesc: "“从提示词到成片剪辑，手把手跑通第一条爆款 AI 短视频”",
      cover: "activity-0",
      sold: 8642,
      price: "¥699",
      priceMeta: "两天 · 含 599 元月卡",
      hrefGroup: "activity",
      hrefIndex: 0,
    },
    {
      title: "AI 进阶集训营",
      desc: "适合掌握一定 AI 创作技能的学员",
      videoTitle: "AI 进阶集训营 · 3 天直播带练",
      videoDesc: "“大师直播拆解爆款镜头、角色一致性控制与视听质感升级”",
      cover: "d51f26559f",
      sold: 6128,
      price: "¥1,299",
      priceMeta: "三天 · 含季卡权益",
      hrefGroup: "activity",
      hrefIndex: 1,
    },
    {
      title: "AI 创作流量精英班",
      desc: "解决账号定位、流量玩法、爆款运营",
      videoTitle: "AI 创作流量精英班 · 5 天陪跑",
      videoDesc: "“打通选题模型、算法推流与商业变现，系统冲刺千万播放”",
      cover: "activity-2",
      sold: 4890,
      price: "¥2,999",
      priceMeta: "五天 · 含年卡及 1v1 陪跑",
      hrefGroup: "featured",
      hrefIndex: 0,
    },
  ],
  drama: [
    {
      title: "新手必学训练营",
      desc: "适合 0 基础小白，一堂课教会你 AI 创作视频",
      videoTitle: "AI 短剧编剧入门 · 8 节实战课",
      videoDesc: "“拆解爆款短剧卡点结构，独立完成 30 集大纲与前 3 集剧本”",
      cover: "6fa081cc0d",
      sold: 5320,
      price: "¥999",
      priceMeta: "三天 · 含 599 元月卡",
      hrefGroup: "featured",
      hrefIndex: 0,
    },
    {
      title: "AI 进阶集训营",
      desc: "适合掌握一定 AI 创作技能的学员",
      videoTitle: "AI 短剧导演实战 · 全流程出片",
      videoDesc: "“从分镜脚本、场景复用到配音合成，完整跑通单集工业化交付”",
      cover: "7a2cf95927",
      sold: 3840,
      price: "¥1,999",
      priceMeta: "五天 · 含季卡与成片指导",
      hrefGroup: "featured",
      hrefIndex: 1,
    },
    {
      title: "AI 创作流量精英班",
      desc: "解决账号定位、流量玩法、爆款运营",
      videoTitle: "海外短剧发行班 · 投流与变现",
      videoDesc: "“联合 NetShort 拆解海外高转化素材、本地化配音与商业分成”",
      cover: "activity-2",
      sold: 2690,
      price: "¥3,999",
      priceMeta: "七天 · 含年卡与发行对接",
      hrefGroup: "featured",
      hrefIndex: 2,
    },
  ],
};

/** 课程广场 / AI成长集训营上方的竖排学习路径. */
export interface PathStep { title: string; desc: string; course: string }
/** `course` is the catalog title the step jumps to (all in the 启航 level of that category). */
export const LEARNING_PATHS: Record<"short" | "drama", PathStep[]> = {
  short: [
    { title: "账号冷启动", desc: "从 0 起号别走弯路！新手账号破局的第一把钥匙", course: "新号冷启动指南：从 0 到第一条破万播放" },
    { title: "选题认知", desc: "别再瞎选题！千万播放的内容早就有迹可循", course: "爆款选题底层结构：拆解千万播放的共同规律" },
    { title: "选题量产", desc: "别再靠灵感做视频！爆款选题库的批量生产术", course: "告别灵感枯竭：个人爆款选题库搭建与复用" },
    { title: "案例拆解", desc: "什么？梵高都开始“接广告”了", course: "脑洞广告实战：用名画与经典 IP 做反差创意" },
  ],
  drama: [
    { title: "编剧思维", desc: "剧本不是小说：短剧写作的思维转换", course: "短剧写作思维：把文字爽点翻译成镜头冲突" },
    { title: "分场写作", desc: "短剧编剧第一课：从梗概到分场的完整流程", course: "短剧编剧入门：从故事梗概到标准分场大纲" },
    { title: "画面叙事", desc: "漫剧入门：画面叙事的基本功", course: "AI 漫剧基础课：分格构图与连续画面叙事" },
  ],
};

/** Course catalog: 短视频 / 短剧 / 精英班 × 启航–登峰. */
export type CourseCategory = "short" | "drama" | "elite" | "camp";
export type CourseLevel = "qihang" | "chengfeng" | "polang" | "dengfeng";
export type CatalogTag = "new" | "vip";
export interface CatalogCourse {
  title: string;
  mentor: string;
  cover: string;
  /** Launch-video preview. Poster stays in `cover` so the detail page can match the card. */
  preview?: string;
  avatar: string;
  category: CourseCategory;
  level?: CourseLevel;
  tag?: CatalogTag;
  /** Core course of its level; everything else is an elective. */
  required?: boolean;
  format?: "video" | "article";
  detailGroup?: "open" | "advanced" | "featured";
  detailIndex?: number;
}
export const COURSE_LEVELS: { id: CourseLevel; zh: string; en: string }[] = [
  { id: "qihang", zh: "启航 · 基础课", en: "Launch · Basics" },
  { id: "chengfeng", zh: "乘风 · 进阶课", en: "Rise · Intermediate" },
  { id: "polang", zh: "破浪 · 达人课", en: "Break · Creator" },
  { id: "dengfeng", zh: "登峰 · 高阶课", en: "Peak · Advanced" },
];

const av = (name: string) => MENTORS.find((m) => m.name === name)?.avatar ?? "be5032f4e1";

const cosmosCover = (id: string) => `https://cdn.cosmos.so/${id}?format=jpeg&w=800`;

export const CATALOG: CatalogCourse[] = [
  { title: "爆款选题底层结构：拆解千万播放的共同规律", mentor: "旧梦留声机", cover: cosmosCover("00134821-1287-4092-9b8e-046557caaff8"), avatar: av("旧梦留声机"), category: "short", level: "qihang", required: true, tag: "new", detailGroup: "advanced", detailIndex: 2 },
  { title: "新号冷启动指南：从 0 到第一条破万播放", mentor: "嘉豪幻想局", cover: cosmosCover("01a0da95-a7f6-76e1-afdb-28ccb50abf75"), avatar: av("嘉豪幻想局"), category: "short", level: "qihang", required: true, tag: "vip", detailGroup: "open", detailIndex: 3 },
  { title: "热点转脚本：三步把灵感写成可拍的分镜", mentor: "旧梦留声机", cover: cosmosCover("01a0dbaa-6ba5-7600-a0c0-ce22ee083a9b"), avatar: av("旧梦留声机"), category: "short", level: "qihang", required: true, detailGroup: "open", detailIndex: 0 },
  { title: "前 3 秒留人术：开头钩子与视觉第一帧设计", mentor: "林小晚呀", cover: cosmosCover("01a17af6-1274-7364-889c-f88c1618de91"), avatar: av("林小晚呀"), category: "short", level: "qihang", required: true, tag: "new" },
  { title: "AI 视频提示词手册：景别、运镜与转场模板", mentor: "致命心动", cover: cosmosCover("2fa49107-1355-4476-b688-980df3cbe5b1"), avatar: av("致命心动"), category: "short", level: "qihang" },
  { title: "低频高质更新法：周更一条的稳定涨粉节奏", mentor: "鼠鼠巴啦啦", cover: cosmosCover("05a6d4e1-ecd7-4aa2-8eff-78fbfd3a655e"), avatar: av("鼠鼠巴啦啦"), category: "short", level: "qihang", tag: "vip" },
  { title: "脑洞广告实战：用名画与经典 IP 做反差创意", mentor: "嘉豪幻想局", cover: cosmosCover("064b2f89-e513-4db3-939f-bb4367a5c191"), avatar: av("嘉豪幻想局"), category: "short", level: "qihang", tag: "vip", detailGroup: "open", detailIndex: 1 },
  { title: "告别灵感枯竭：个人爆款选题库搭建与复用", mentor: "林小晚呀", cover: cosmosCover("067f9276-7517-494b-80cb-0ea85eb0f8a0"), avatar: av("林小晚呀"), category: "short", level: "qihang", tag: "vip", detailGroup: "advanced", detailIndex: 1 },
  { title: "封面点击率公式：缩略图构图与标题钩子配对", mentor: "致命心动", cover: cosmosCover("1887c986-67f4-4db6-8db4-a36f708e08d0"), avatar: av("致命心动"), category: "short", level: "qihang", tag: "new" },
  { title: "口播提词与节奏：30 秒讲清一个观点", mentor: "咪的妙脆角", cover: cosmosCover("19fe2f50-0e86-4647-8649-31595c0c416e"), avatar: av("咪的妙脆角"), category: "short", level: "qihang" },
  { title: "BGM 选曲心法：情绪铺底与卡点不踩雷", mentor: "咪的妙脆角", cover: cosmosCover("1a529410-7c33-4604-80dd-e7ce59036f8c"), avatar: av("咪的妙脆角"), category: "short", level: "qihang", tag: "vip" },
  { title: "评论区互动话术：把完播变成私信与关注", mentor: "B面人生", cover: cosmosCover("1c95fc41-2556-4df1-b9da-75bcbe63adcf"), avatar: av("B面人生"), category: "short", level: "qihang" },
  { title: "AI 分镜脚本模板库：20 套可直接套用的结构图解", mentor: "旧梦留声机", cover: cosmosCover("07f7b7c6-1f60-41d3-9a5d-6da42ca5f290"), avatar: av("旧梦留声机"), category: "short", level: "qihang", format: "article" },
  { title: "爆款开头文案公式：50 个高留存第一句拆解手册", mentor: "林小晚呀", cover: cosmosCover("0bf9dbb4-35ef-4a47-8658-c100605b8151"), avatar: av("林小晚呀"), category: "short", level: "qihang", format: "article" },
  { title: "运镜提示词对照表：中英双语镜头词典与参数清单", mentor: "致命心动", cover: cosmosCover("0ea34e52-91f7-4964-a1fd-6e2fb4626a10"), avatar: av("致命心动"), category: "short", level: "qihang", format: "article" },
  { title: "账号定位自检清单：从人设、选题到发布时间全攻略", mentor: "嘉豪幻想局", cover: cosmosCover("0eece19b-eeac-40f6-b2b4-b3561256ffb5"), avatar: av("嘉豪幻想局"), category: "short", level: "qihang", format: "article" },
  { title: "奇观视觉叙事：把超现实想象拍成 3000 万爆款", mentor: "旧梦留声机", cover: cosmosCover("07f7b7c6-1f60-41d3-9a5d-6da42ca5f290"), avatar: av("旧梦留声机"), category: "short", level: "chengfeng", required: true, detailGroup: "open", detailIndex: 0 },
  { title: "系列化内容设计：用 30 条片子立住一个世界观", mentor: "林小晚呀", cover: cosmosCover("0bf9dbb4-35ef-4a47-8658-c100605b8151"), avatar: av("林小晚呀"), category: "short", level: "chengfeng", required: true, detailGroup: "open", detailIndex: 4 },
  { title: "AI 视频的情绪温度：让观众产生真实共鸣", mentor: "B面人生", cover: cosmosCover("0ea34e52-91f7-4964-a1fd-6e2fb4626a10"), avatar: av("B面人生"), category: "short", level: "chengfeng", detailGroup: "advanced", detailIndex: 0 },
  { title: "账号人格化塑造：打造高辨识度美学风格", mentor: "B面人生", cover: cosmosCover("0eece19b-eeac-40f6-b2b4-b3561256ffb5"), avatar: av("B面人生"), category: "short", level: "chengfeng", required: true, detailGroup: "advanced", detailIndex: 3 },
  { title: "多平台分发改造：一条成片适配抖快红书", mentor: "林小晚呀", cover: cosmosCover("1cb6871a-e0ee-4f97-babb-bfc46df852f5"), avatar: av("林小晚呀"), category: "short", level: "chengfeng", tag: "new" },
  { title: "人设反差实验：同一选题三种人格怎么拍", mentor: "嘉豪幻想局", cover: cosmosCover("1f278d9b-d066-455e-bff3-80acb3678a87"), avatar: av("嘉豪幻想局"), category: "short", level: "chengfeng", tag: "vip" },
  { title: "合集页转化漏斗：从单条爆款到主页停留", mentor: "致命心动", cover: cosmosCover("20ce908f-6ac5-42ab-9a16-5ee2a4ad48f2"), avatar: av("致命心动"), category: "short", level: "chengfeng" },
  { title: "摆脱 AI 廉价感：画面质感与细节精修指南", mentor: "致命心动", cover: cosmosCover("1134f112-eea6-482b-a018-a15fd8fbceaa"), avatar: av("致命心动"), category: "short", level: "polang", required: true, detailGroup: "open", detailIndex: 2 },
  { title: "导演视听思维：从单镜头好看走到完整叙事", mentor: "鼠鼠巴啦啦", cover: cosmosCover("127f6c6b-e517-4351-8ff9-67780c68d7e9"), avatar: av("鼠鼠巴啦啦"), category: "short", level: "polang", required: true, tag: "vip", detailGroup: "advanced", detailIndex: 6 },
  { title: "推拉摇移的情绪语法：进阶运镜与剪辑节奏", mentor: "鼠鼠巴啦啦", cover: cosmosCover("137f2454-5127-450e-8d12-3c4bd600aace"), avatar: av("鼠鼠巴啦啦"), category: "short", level: "polang", tag: "vip", detailGroup: "advanced", detailIndex: 5 },
  { title: "角色一致性工作流：同一面孔跨镜头不崩坏", mentor: "旧梦留声机", cover: cosmosCover("25ab071e-3804-473b-9b26-7031852a5874"), avatar: av("旧梦留声机"), category: "short", level: "polang", tag: "new" },
  { title: "长镜头调度：一镜到底的构图与节奏控制", mentor: "鼠鼠巴啦啦", cover: cosmosCover("267ea2cc-b3a2-403c-9148-b49806fc3bd2"), avatar: av("鼠鼠巴啦啦"), category: "short", level: "polang", tag: "vip" },
  { title: "电影感调色方法论：光影层次与色调统一", mentor: "致命心动", cover: cosmosCover("13a7b675-3afc-4d0a-9b63-0f34941de73e"), avatar: av("致命心动"), category: "short", level: "dengfeng", required: true, tag: "vip" },
  { title: "创作者商业变现：从内容作品到品牌商单交付", mentor: "林小晚呀", cover: cosmosCover("161318e6-f4e1-49a7-b5ab-9aafd20c62e8"), avatar: av("林小晚呀"), category: "short", level: "dengfeng", required: true, tag: "vip" },
  { title: "百万粉增长模型：数据复盘与矩阵化运营", mentor: "致命心动", cover: cosmosCover("17f7272e-9596-485a-8674-0d34fb188b3a"), avatar: av("致命心动"), category: "short", level: "dengfeng", tag: "vip", detailGroup: "advanced", detailIndex: 7 },
  { title: "工作室流水线：三人小团队的周更产能模型", mentor: "旧梦留声机", cover: cosmosCover("28dccaf1-5a6c-43bf-b6e1-d2a5e2e4843d"), avatar: av("旧梦留声机"), category: "short", level: "dengfeng", tag: "vip" },
  { title: "品牌片提案模板：从 brief 到成片验收清单", mentor: "林小晚呀", cover: cosmosCover("2a030b2c-c576-4120-8de6-fd78238fd8fe"), avatar: av("林小晚呀"), category: "short", level: "dengfeng", tag: "new" },
  { title: "短剧编剧入门：从故事梗概到标准分场大纲", mentor: "嘉豪幻想局", cover: cosmosCover("1887c986-67f4-4db6-8db4-a36f708e08d0"), avatar: av("嘉豪幻想局"), category: "drama", level: "qihang", required: true, tag: "new", detailGroup: "open", detailIndex: 6 },
  { title: "短剧写作思维：把文字爽点翻译成镜头冲突", mentor: "嘉豪幻想局", cover: cosmosCover("19fe2f50-0e86-4647-8649-31595c0c416e"), avatar: av("嘉豪幻想局"), category: "drama", level: "qihang", required: true, detailGroup: "open", detailIndex: 7 },
  { title: "AI 漫剧基础课：分格构图与连续画面叙事", mentor: "林小晚呀", cover: cosmosCover("1a529410-7c33-4604-80dd-e7ce59036f8c"), avatar: av("林小晚呀"), category: "drama", level: "qihang", detailGroup: "open", detailIndex: 5 },
  { title: "人物小传写作：一眼立住人设的三要素", mentor: "嘉豪幻想局", cover: cosmosCover("2a05a2d5-cf3c-4dff-bc50-25abf5656380"), avatar: av("嘉豪幻想局"), category: "drama", level: "qihang", required: true, tag: "new" },
  { title: "对白口语化训练：去掉说明书腔的改写练习", mentor: "咪的妙脆角", cover: cosmosCover("00134821-1287-4092-9b8e-046557caaff8"), avatar: av("咪的妙脆角"), category: "drama", level: "qihang" },
  { title: "开篇三集结构：把观众留到付费卡点", mentor: "林小晚呀", cover: cosmosCover("01a0da95-a7f6-76e1-afdb-28ccb50abf75"), avatar: av("林小晚呀"), category: "drama", level: "qihang", tag: "vip" },
  { title: "反转镜头设计：用景别切换放大戏剧张力", mentor: "旧梦留声机", cover: cosmosCover("1c95fc41-2556-4df1-b9da-75bcbe63adcf"), avatar: av("旧梦留声机"), category: "drama", level: "chengfeng", required: true, tag: "vip" },
  { title: "多线叙事编排：主线推进与支线伏笔回收", mentor: "嘉豪幻想局", cover: cosmosCover("1cb6871a-e0ee-4f97-babb-bfc46df852f5"), avatar: av("嘉豪幻想局"), category: "drama", level: "chengfeng", tag: "vip" },
  { title: "集尾卡点艺术：提升完播与追更率的钩子公式", mentor: "林小晚呀", cover: cosmosCover("1f278d9b-d066-455e-bff3-80acb3678a87"), avatar: av("林小晚呀"), category: "drama", level: "chengfeng", required: true },
  { title: "短剧全案制片：从立项剧本到成片交付复盘", mentor: "鼠鼠巴啦啦", cover: cosmosCover("20ce908f-6ac5-42ab-9a16-5ee2a4ad48f2"), avatar: av("鼠鼠巴啦啦"), category: "drama", level: "polang", required: true, tag: "vip" },
  { title: "角色与场景一致性：长篇 AI 短剧工业化流程", mentor: "林小晚呀", cover: cosmosCover("25ab071e-3804-473b-9b26-7031852a5874"), avatar: av("林小晚呀"), category: "drama", level: "polang", required: true, tag: "vip" },
  { title: "短剧声音设计：对白空间感、音效与情绪配乐", mentor: "咪的妙脆角", cover: cosmosCover("267ea2cc-b3a2-403c-9148-b49806fc3bd2"), avatar: av("咪的妙脆角"), category: "drama", level: "polang", detailGroup: "advanced", detailIndex: 4 },
  { title: "短剧发行与变现：付费投流、平台分账与商单", mentor: "B面人生", cover: cosmosCover("28dccaf1-5a6c-43bf-b6e1-d2a5e2e4843d"), avatar: av("B面人生"), category: "drama", level: "dengfeng", required: true, tag: "vip" },
  { title: "投流数据诊断：用完播与转化曲线优化下一部", mentor: "致命心动", cover: cosmosCover("2a030b2c-c576-4120-8de6-fd78238fd8fe"), avatar: av("致命心动"), category: "drama", level: "dengfeng", required: true, tag: "vip" },
  { title: "从爆款单剧到厂牌：短剧 IP 长期孵化路径", mentor: "旧梦留声机", cover: cosmosCover("2a05a2d5-cf3c-4dff-bc50-25abf5656380"), avatar: av("旧梦留声机"), category: "drama", level: "dengfeng", tag: "vip" },
];

/** Product launch films from https://recent.design/launch-videos */
const LAUNCH_VIDEOS = [
  "6d0od0c",
  "jktxo7i",
  "iiqopp1",
  "ihlenv4",
  "kktpgwe",
  "kci7858",
  "jujypdo",
  "8cdg7k4",
  "s09xkvb",
  "kynsyr2",
  "3ap9zr0",
  "5da2irl",
  "7fod8dj",
  "pocselu",
  "wn8br88",
  "of65628",
  "a33z6pw",
  "2ujlmke",
] as const;

for (const [index, course] of CATALOG.entries()) {
  const id = LAUNCH_VIDEOS[index % LAUNCH_VIDEOS.length];
  course.cover = `https://cdn.recent.design/items/${id}/0/poster/1200.webp`;
  course.preview = `https://cdn.recent.design/items/${id}/0/1280x720.mp4`;
}



export interface Activity {
  title: string;
  date: string;
  verb: "live" | "start" | "camp";
  cover: string;
  badge?: string;
  host: string;
  avatar: string;
  role?: string;
}
export const ACTIVITIES: Activity[] = [
  { title: "AIGC 创作大赛 · 赛事训练营", date: "11-20 15:00", verb: "live", cover: "activity-0", host: "旧梦留声机", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a22b46c1ed7694bc2b997a981125d6.jpeg", role: "赛事导师" },
  { title: "AIGC 训练营 · 大师直播课", date: "12-02 11:00", verb: "live", cover: "activity-1", badge: "官方", host: "嘉豪幻想局", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f79dfce705aa2d976efd4845e0a.jpg", role: "直播主讲" },
  { title: "跳跃创作者 · 线下沙龙", date: "12-14 14:00", verb: "start", cover: "activity-2", host: "林小晚呀", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f34b04577b38ba36ff7679f58b4.png", role: "沙龙嘉宾" },
  { title: "新年创作马拉松 · 48 小时挑战", date: "01-01 00:00", verb: "start", cover: "activity-3", host: "B面人生", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f78148172a2b04bc8d352da02e8.jpg", role: "挑战导师" },
  { title: "新手 7 天起号训练营 · 第三期", date: "12-08 10:00", verb: "camp", cover: "activity-4", host: "致命心动", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f4715be71c1a8929809b7bb5210.jpg", role: "训练营导师" },
  { title: "AI 短剧剧本工作坊 · 直播带练", date: "12-21 20:00", verb: "live", cover: "activity-5", host: "咪的妙脆角", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f5e3c4b77acab5105d0a455129c.jpg", role: "工作坊主讲" },
  { title: "AI 音乐视频专场 · 线上沙龙", date: "12-28 19:30", verb: "start", cover: "activity-6", host: "鼠鼠巴啦啦", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a22b48b3b27009a0afeea8cff6e5b2.jpeg", role: "沙龙主讲" },
  { title: "跳跃年度创作者大会", date: "01-10 14:00", verb: "start", cover: "activity-7", host: "旧梦留声机", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a22b46c1ed7694bc2b997a981125d6.jpeg", role: "大会嘉宾" },
];

// Content form for the filter. Every course in the source is a video course, so all start as "video".
export type CourseFormat = "graphic" | "video";

export interface CampCourse {
  title: string;
  desc: string;
  features: string[];
  host: string;
  badge: string;
  badgeEn: string;
  tone: FeaturedTone;
  learners: number;
  cover: string;
  /** Index into ACTIVITIES for the detail route. */
  activityIndex: number;
  startsAt: string;
}

/** 训练营：跟练型产品卡，复用活动封面与详情路由。 */
export const CAMPS: CampCourse[] = [
  {
    title: "新手 7 天起号训练营 · 第三期",
    desc: "从账号定位到第一条破万播放，7 天跟着导师日日实操、日日复盘。",
    features: ["7 天每日任务与导师逐条点评", "结营一对一账号诊断", "同期学员社群答疑"],
    host: "致命心动",
    badge: "开营在即",
    badgeEn: "Starting soon",
    tone: "new",
    learners: 3260,
    cover: "activity-4",
    activityIndex: 4,
    startsAt: "12-08 10:00",
  },
  {
    title: "AIGC 创作大赛 · 赛事训练营",
    desc: "以赛代练，完整走一遍从选题、生成到成片的全流程，优秀作品直通赛事评审与流量扶持。",
    features: ["导师陪跑完整参赛流程", "优秀作品直通赛事评审", "流量扶持与资源对接"],
    host: "旧梦留声机",
    badge: "官方推荐",
    badgeEn: "Official pick",
    tone: "hot",
    learners: 8642,
    cover: "activity-0",
    activityIndex: 0,
    startsAt: "11-20 15:00",
  },
  {
    title: "AIGC 训练营 · 大师直播课",
    desc: "导师直播带练，从基础操作到生图生视频全覆盖，现场拆解学员作品、即时答疑。",
    features: ["导师直播带练全覆盖", "现场拆解学员作品", "即时答疑与回放"],
    host: "嘉豪幻想局",
    badge: "直播带练",
    badgeEn: "Live guided",
    tone: "ticket",
    learners: 6128,
    cover: "activity-1",
    activityIndex: 1,
    startsAt: "12-02 11:00",
  },
  {
    title: "新年创作马拉松 · 48 小时挑战",
    desc: "48 小时高强度创作冲刺，用命题实战逼出你的代表作，优胜者获得专访与推荐位。",
    features: ["48 小时命题创作冲刺", "导师全程在线陪跑", "优胜者专访与推荐位"],
    host: "B面人生",
    badge: "限时挑战",
    badgeEn: "Limited sprint",
    tone: "hot",
    learners: 5120,
    cover: "activity-3",
    activityIndex: 3,
    startsAt: "01-01 00:00",
  },
];

export type FeaturedTone = "hot" | "ticket" | "new";
export interface FeaturedCourse { title: string; desc: string; features: string[]; author: string; badge: string; badgeEn: string; tone: FeaturedTone; format: CourseFormat; learners: number; price: number; cover: string }
export const FEATURED: FeaturedCourse[] = [
  {
    title: "「大年」社群门票 · 短剧编剧课 · 8 节课 + 主编逐稿反馈",
    desc: "飞卢「稿费之王」、国内 500 部短剧制片人大年带教 · 从爆款网文到爆款短剧",
    features: [
      "8 节短剧编剧课（短剧认知、大纲、开篇节奏、镜头拉片、剧情推演、画面感、信息差、扫榜单）",
      "内部投稿通道，写完直接投",
      "资深主编逐稿反馈、随学随点评",
      "编剧成长社群",
    ],
    author: "大年",
    badge: "热门报名中",
    badgeEn: "Enrolling now",
    format: "video",
    tone: "hot",
    learners: 19000,
    price: 199,
    cover: "2fa4d3ae34",
  },
  {
    title: "「幻想奇点」社群门票 · 入群免费学 AIGC 零基础课",
    desc: "「幻想奇点」社群门票 · 主创阿边、梅比乌斯 AI · 入群免费学 AIGC 零基础课程",
    features: [
      "社群门票：随时答疑、每月作业直播讲评、作品千赞送 5 万积分、商单机会",
      "入群免费学：AIGC 零基础课程 4 集正课（AI 模型、MJ、AIGC 视频制作、Skill）+ 随课配套资料 12 份",
    ],
    author: "阿边",
    badge: "社群门票",
    badgeEn: "Community pass",
    format: "video",
    tone: "ticket",
    learners: 26000,
    price: 99,
    cover: "featured-flim",
  },
  {
    title: "「蔡梦熙」社区门票 + AIGC 导演实战课 · 二期 · 全套方案",
    desc: "「蔡梦熙」社区门票 + AIGC 导演实战课 · 二期 · 34 节",
    features: [
      "三门导演实战课：声音课 · 孙晨熙 6 节、画面与导演 · 草帽小蔡 24 节、MJ 与配乐 · 命比梦长 4 节",
      "再送一期《直通 8 堂 AIGC 实战课》全集",
    ],
    author: "蔡梦熙",
    badge: "NEW 5.0",
    badgeEn: "New 5.0",
    format: "video",
    tone: "new",
    learners: 14000,
    price: 299,
    cover: "featured-runner",
  },
  {
    title: "「AI 萌宠」短视频制作课 · 从角色设计到成片输出",
    desc: "萌宠赛道头部创作者带练 · 零基础可学，可用自己的毛孩子制作",
    features: [
      "萌宠 AI 视频内容认知 · 设计你的萌宠主角",
      "角色一致性核心技巧",
      "起号到数据复盘方法",
    ],
    author: "萌宠创作者",
    badge: "新上线",
    badgeEn: "New",
    format: "video",
    tone: "new",
    learners: 6800,
    price: 99,
    cover: "featured-palette",
  },
];

export interface MasterClass { title: string; mentor: string; format: CourseFormat; learners: number; cover: string; avatar: string }
export const OPEN_COURSES: MasterClass[] = [
  { title: "把\"不可能的想象\"变成 3930 万人围观的视觉故事", mentor: "旧梦留声机", format: "video", learners: 23000, cover: "d51f26559f", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a22b46c1ed7694bc2b997a981125d6.jpeg" },
  { title: "什么？梵高都开始\"接广告\"了", mentor: "嘉豪幻想局", format: "video", learners: 18000, cover: "c0986a2aa7", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f79dfce705aa2d976efd4845e0a.jpg" },
  { title: "为什么你的 AI 视频一眼就\"廉价\"？高级感的底层秘密", mentor: "致命心动", format: "video", learners: 12000, cover: "664c152b53", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f4715be71c1a8929809b7bb5210.jpg" },
  { title: "从 0 起号别走弯路！新手账号破局的第一把钥匙", mentor: "嘉豪幻想局", format: "video", learners: 9860, cover: "4f6b9990e8", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f79dfce705aa2d976efd4845e0a.jpg" },
  { title: "30 条视频捏出 151 万人追捧的奇幻宇宙", mentor: "林小晚呀", format: "video", learners: 15000, cover: "b2cc44fcca", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f34b04577b38ba36ff7679f58b4.png" },
  { title: "漫剧入门：画面叙事的基本功", mentor: "林小晚呀", format: "video", learners: 9600, cover: "be5032f4e1", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f34b04577b38ba36ff7679f58b4.png" },
  { title: "短剧编剧第一课：从梗概到分场的完整流程", mentor: "嘉豪幻想局", format: "video", learners: 7600, cover: "66ec2aa339", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f79dfce705aa2d976efd4845e0a.jpg" },
  { title: "剧本不是小说：短剧写作的思维转换", mentor: "嘉豪幻想局", format: "video", learners: 8200, cover: "c0986a2aa7", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f79dfce705aa2d976efd4845e0a.jpg" },
];

/** Prototype watch history — open courses with a progress ratio. */
export interface RecentWatch {
  title: string;
  mentor: string;
  cover: string;
  avatar: string;
  progress: number;
  href: string;
}
const watchOf = (index: number, progress: number): RecentWatch => {
  const course = OPEN_COURSES[index];
  return {
    title: course.title,
    mentor: course.mentor,
    cover: course.cover,
    avatar: course.avatar,
    progress,
    href: `/academy/course?c=open-${index}`,
  };
};
export const RECENT_WATCHES: RecentWatch[] = [
  watchOf(0, 0.68),
  watchOf(4, 0.42),
  watchOf(2, 0.91),
  watchOf(1, 0.23),
  watchOf(5, 0.55),
];

export const ADVANCED_COURSES: MasterClass[] = [
  { title: "「内容由 AI 构成，但情感比真的还真。」", mentor: "B面人生", format: "video", learners: 8600, cover: "4a8834d0a6", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f78148172a2b04bc8d352da02e8.jpg" },
  { title: "别再靠灵感做视频！爆款选题库的批量生产术", mentor: "林小晚呀", format: "video", learners: 7200, cover: "321b144c3b", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f34b04577b38ba36ff7679f58b4.png" },
  { title: "别再瞎选题！千万播放的内容早就有迹可循", mentor: "旧梦留声机", format: "video", learners: 6900, cover: "44235cf4a6", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a22b46c1ed7694bc2b997a981125d6.jpeg" },
  { title: "38 条视频狂揽 549.5 万赞，她把 AI 账号做成一座乌托邦", mentor: "B面人生", format: "video", learners: 5400, cover: "e897eed665", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f78148172a2b04bc8d352da02e8.jpg" },
  { title: "声音设计：情绪声场与配乐的情绪杠杆", mentor: "咪的妙脆角", format: "video", learners: 4800, cover: "6fa081cc0d", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f5e3c4b77acab5105d0a455129c.jpg" },
  { title: "镜头语言进阶课：推拉摇移里的情绪设计", mentor: "鼠鼠巴啦啦", format: "video", learners: 4300, cover: "498b493d13", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a22b48b3b27009a0afeea8cff6e5b2.jpeg" },
  { title: "导演思维进阶：从\"会拍\"到\"会讲故事\"", mentor: "鼠鼠巴啦啦", format: "video", learners: 3900, cover: "7a2cf95927", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a22b48b3b27009a0afeea8cff6e5b2.jpeg" },
  { title: "账号运营进阶：百万粉丝的系统化增长打法", mentor: "致命心动", format: "video", learners: 3600, cover: "0b2ee9066f", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f4715be71c1a8929809b7bb5210.jpg" },
];

export const SAVED_COURSES: Array<{
  title: string;
  mentor: string;
  cover: string;
  avatar?: string;
  href: string;
}> = [0, 1, 2].map((index) => {
  const course = ADVANCED_COURSES[index];
  return {
    title: course.title,
    mentor: course.mentor,
    cover: course.cover,
    avatar: course.avatar,
    href: `/academy/course?c=adv-${index}`,
  };
});

// ---------------------------------------------------------------------------
// Course detail. Each card on the academy page opens its own course via ?c=<group>-<index>.
// Only the demo course has chapters and a full intro; other cards show what the source data has.
// ---------------------------------------------------------------------------

export interface Lesson { title: string; duration: string; free?: boolean }
export interface Chapter { title: string; lessons: Lesson[] }

/** VIP tiers that can unlock academy courses (matches VipPage plan ids). */
export type MemberPlan = "basic" | "pro" | "creator";

/**
 * How a gated course unlocks:
 * - member: any VIP at or above `minPlan` can watch (included with membership)
 * - course: needs a separate unlock; members at or above `minPlan` may free-unlock
 *   with a monthly quota; others are asked to upgrade. `pointsCost` is the
 *   points price when free unlocks are exhausted.
 */
export type CourseAccess =
  | { kind: "member"; minPlan: MemberPlan }
  | { kind: "course"; minPlan?: MemberPlan; pointsCost?: number };

/** Default points price by the course’s minimum VIP floor (prototype). */
export const POINTS_COST_BY_PLAN: Record<MemberPlan, number> = {
  basic: 800,
  pro: 1200,
  creator: 2000,
};

export function pointsCostOf(access: CourseAccess | undefined): number | undefined {
  if (!access || access.kind !== "course") return undefined;
  if (typeof access.pointsCost === "number" && access.pointsCost > 0) return access.pointsCost;
  return access.minPlan ? POINTS_COST_BY_PLAN[access.minPlan] : 1000;
}

export interface CourseDetail {
  key: string;
  title: string;
  desc?: string;
  cover: string;
  preview?: string;
  /** free: 免费公开课；member: 会员可看（兼容旧字段；新逻辑以 access 为准） */
  tag?: "free" | "member";
  /** Gate mode + minimum VIP tier. When set, the cover shows a member/course gate. */
  access?: CourseAccess;
  /** 章节与介绍来自草稿（academyDrafts.ts），页面会标注“草稿”。 */
  draft?: boolean;
  learners?: number;
  lessons?: number;
  hours?: number;
  rating?: number;
  mentor?: { name: string; role?: string; bio?: string; avatar?: string };
  chapters: Chapter[];
  intro: { lead?: string; learn?: string[]; audience?: string[]; requirement?: string };
}

/** Featured courses rotate Basic → Pro → Creator so the gate can demo each tier. */
export const FEATURED_MIN_PLAN: MemberPlan[] = ["basic", "pro", "creator", "pro"];

/** Advanced courses use course-unlock; some also name a VIP floor. */
const ADVANCED_ACCESS: Array<CourseAccess | undefined> = [
  { kind: "course", minPlan: "pro", pointsCost: 1200 },
  { kind: "course", minPlan: "basic", pointsCost: 800 },
  { kind: "course", minPlan: "creator", pointsCost: 2000 },
  { kind: "course", pointsCost: 1000 },
  { kind: "course", minPlan: "pro", pointsCost: 1500 },
  { kind: "course", minPlan: "basic", pointsCost: 900 },
  { kind: "course", minPlan: "creator", pointsCost: 2200 },
  { kind: "course", minPlan: "pro", pointsCost: 1300 },
];

export const COURSE: CourseDetail = {
  key: "demo",
  tag: "free",
  title: "旧梦留声机工作流全解：千万级爆款复盘",
  desc: "千万级播放爆款视频的完整创作工作流首次公开，从选题、分镜到成片，逐帧拆解创作思路与 AI 工具链。",
  cover: "d51f26559f",
  lessons: 8,
  hours: 2.6,
  learners: 8943,
  rating: 4.8,
  mentor: { name: "旧梦留声机", role: "跳跃视界签约导演 · 千万播放爆款创作者", bio: "千万级播放爆款创作者，首部 AI 短剧作品 21 小时破亿曝光。专注 AI 短剧叙事结构与情感表达。", avatar: "be5032f4e1" },
  chapters: [
    {
      title: "选题与策划",
      lessons: [
        { title: "如何找到千万级播放的选题方向", duration: "18:32", free: true },
        { title: "爆款短剧的选题公式与验证方法", duration: "22:15", free: true },
        { title: "从 0 到 1 搭建选题库", duration: "15:48" },
      ],
    },
    {
      title: "分镜与脚本",
      lessons: [
        { title: "AI 短剧分镜设计原则", duration: "20:07", free: true },
        { title: "用跳跃画布快速生成分镜", duration: "24:33" },
        { title: "分镜到成片的完整工作流", duration: "19:52" },
      ],
    },
    {
      title: "AI 成片实战",
      lessons: [
        { title: "千万级爆款完整复盘（上）", duration: "28:41" },
        { title: "千万级爆款完整复盘（下）", duration: "26:15" },
      ],
    },
  ] satisfies Chapter[],
  intro: {
    lead: "这是一门由千万级播放爆款创作者「旧梦留声机」亲自录制的实战课程。课程首次完整公开了从选题策划到 AI 成片的全链路工作流，包含真实爆款案例的逐帧拆解。",
    learn: [
      "千万级播放爆款的选题公式与验证方法",
      "AI 短剧分镜设计的核心原则与实操技巧",
      "跳跃画布从分镜到成片的完整工作流",
      "真实爆款案例的逐帧拆解与复盘",
      "如何搭建属于自己的可持续选题库",
    ],
    audience: ["想要入门 AI 短剧创作的新手", "已有基础但播放量遇到瓶颈的创作者", "希望掌握完整 AI 工作流的运营人员"],
    requirement: "无需任何视频制作经验。课程使用跳跃视界平台作为主要创作工具，注册即可免费开始。",
  },
};

export type CourseGroup = "featured" | "open" | "advanced" | "activity" | "related" | "catalog" | "product";

export const courseHref = (group: CourseGroup, index: number) => `/academy/course?c=${group}-${index}`;

/** Open the catalog course itself so the detail cover matches the card. */
export function catalogCourseHref(course: CatalogCourse): string {
  const index = CATALOG.indexOf(course);
  return index >= 0 ? courseHref("catalog", index) : "/academy/course";
}


const masterDetail = (course: MasterClass, index: number, group: "open" | "advanced"): CourseDetail => {
  const bio = MENTORS.find((m) => m.name === course.mentor)?.bio;
  const access = group === "advanced" ? ADVANCED_ACCESS[index] : undefined;
  return {
    key: `${group}-${index}`,
    title: course.title,
    cover: course.cover,
    tag: group === "open" ? "free" : access ? "member" : undefined,
    access,
    learners: course.learners,
    mentor: { name: course.mentor, avatar: course.avatar, bio },
    chapters: [],
    intro: {},
  };
};

/** Looks up the course behind a card and merges in its draft chapters / intro when it has one. */
export function resolveCourse(key: string | null): CourseDetail {
  const base = baseCourse(key);
  const draft = key ? COURSE_DRAFTS[key] : undefined;
  if (!draft || base.key === "demo") return base;
  const chapters = draft.chapters ?? base.chapters;
  return {
    ...base,
    draft: true,
    chapters,
    lessons: chapters.reduce((total, item) => total + item.lessons.length, 0) || undefined,
    intro: { ...base.intro, ...draft.intro },
  };
}

/** Unknown or missing keys fall back to the demo course. */
function baseCourse(key: string | null): CourseDetail {
  if (!key) return COURSE;
  const dash = key.lastIndexOf("-");
  const group = key.slice(0, dash);
  const index = Number(key.slice(dash + 1));
  if (dash < 0 || !Number.isInteger(index) || index < 0) return COURSE;

  switch (group as CourseGroup) {
    case "featured": {
      const course = FEATURED[index];
      if (!course) return COURSE;
      const avatar = MENTORS.find((m) => m.name === course.author)?.avatar;
      const minPlan = FEATURED_MIN_PLAN[index] ?? "basic";
      return {
        key,
        title: course.title,
        desc: course.desc,
        cover: course.cover,
        tag: "member",
        // Featured tickets need an unlock; members at minPlan+ spend a monthly free unlock.
        access: { kind: "course", minPlan, pointsCost: POINTS_COST_BY_PLAN[minPlan] },
        learners: course.learners,
        mentor: { name: course.author, avatar, role: "课程主讲" },
        chapters: [],
        intro: { learn: course.features },
      };
    }
    case "open":
      return OPEN_COURSES[index] ? masterDetail(OPEN_COURSES[index], index, "open") : COURSE;
    case "advanced":
      return ADVANCED_COURSES[index] ? masterDetail(ADVANCED_COURSES[index], index, "advanced") : COURSE;
    case "activity": {
      // 热门课程详情：走会员解锁 + 侧栏 CourseOffer。
      const activity = ACTIVITIES[index];
      if (!activity) return COURSE;
      const bio = MENTORS.find((m) => m.name === activity.host)?.bio;
      const hot = HOT_COURSES.find((item) => item.hrefIndex === index);
      return {
        key,
        title: activity.title,
        desc: hot?.desc,
        cover: activity.cover,
        tag: "member",
        access: { kind: "course", minPlan: "basic", pointsCost: POINTS_COST_BY_PLAN.basic },
        mentor: { name: activity.host, avatar: activity.avatar, role: activity.role, bio },
        chapters: [],
        intro: {},
      };
    }
    case "product": {
      const product = COURSE_PRODUCTS[index];
      if (!product) return COURSE;
      return {
        key,
        title: `${product.title} · ${product.headline.join("")}`,
        desc: product.points.join(" · "),
        cover: product.cover,
        tag: "member",
        access: { kind: "course", minPlan: "basic", pointsCost: POINTS_COST_BY_PLAN.basic },
        chapters: [],
        intro: { learn: product.points },
      };
    }
    case "related": {
      const related = RELATED[index];
      if (!related) return COURSE;
      return {
        key,
        title: related.title,
        cover: related.cover,
        mentor: { name: related.mentor, avatar: related.avatar },
        chapters: [],
        intro: {},
      };
    }
    case "catalog": {
      const course = CATALOG[index];
      if (!course) return COURSE;
      const bio = MENTORS.find((mentor) => mentor.name === course.mentor)?.bio;
      const member = course.tag === "vip";
      return {
        key,
        title: course.title,
        cover: course.cover,
        preview: course.preview,
        tag: member ? "member" : "free",
        access: member ? { kind: "member", minPlan: "basic" } : undefined,
        mentor: { name: course.mentor, avatar: course.avatar, bio },
        chapters: [],
        intro: {},
      };
    }
    default:
      return COURSE;
  }
}

export interface Comment { name: string; avatar: string; time: string; body: string; helpful: number; reply?: string }
export const COMMENTS: Comment[] = [
  {
    name: "创作者小王",
    avatar: "66ec2aa339",
    time: "3 天前",
    body: "选题公式真的醍醐灌顶！之前一直在盲目做内容，学完第一章就重新梳理了整个账号方向，第三条视频就破了 10 万播放。",
    helpful: 42,
    reply: "太好了！选题方向的调整是最关键的一步，期待你后续的爆款。如果在分镜环节遇到问题，可以在第二章的社群里随时提问。",
  },
  {
    name: "AI 小能手",
    avatar: "ab79a5fca0",
    time: "1 周前",
    body: "分镜那一章讲得非常细，跳跃画布的操作演示很清晰。建议配合第二章的实操练习一起做，效果翻倍。",
    helpful: 28,
  },
  {
    name: "短剧新手",
    avatar: "8be08a6aaf",
    time: "5 天前",
    body: "作为完全零基础的小白，这门课让我少走了至少三个月的弯路。特别是选题验证那部分，实操性很强。",
    helpful: 35,
  },
];

export interface RelatedCourse { title: string; mentor: string; cover: string; avatar: string }
/** 相关课程封面：视频课使用 recent.design launch-videos 海报。 */
export const RELATED: RelatedCourse[] = [
  { title: "把\"不可能的想象\"变成 3930 万人围观的视觉故事", mentor: "旧梦留声机", cover: "https://cdn.recent.design/items/bf5fzjm/0/poster/1200.webp", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a22b46c1ed7694bc2b997a981125d6.jpeg" },
  { title: "让 AI 替你讲故事", mentor: "嘉豪幻想局", cover: "https://cdn.recent.design/items/2r1vgdf/0/poster/1200.webp", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f79dfce705aa2d976efd4845e0a.jpg" },
  { title: "什么？梵高都开始\"接广告\"了", mentor: "林小晚呀", cover: "https://cdn.recent.design/items/lpkgoxi/0/poster/1200.webp", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f34b04577b38ba36ff7679f58b4.png" },
  { title: "情感叙事入门：让观众为 AI 故事掉眼泪", mentor: "B面人生", cover: "https://cdn.recent.design/items/sldx31n/0/poster/1200.webp", avatar: "https://aicreator-prod-1453839163.cos.ap-shanghai.myqcloud.com/manual/upload/2117927449900994562/academy/01a24f78148172a2b04bc8d352da02e8.jpg" },
];
