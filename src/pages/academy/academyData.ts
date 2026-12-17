import { COURSE_DRAFTS } from "./academyDrafts";

// Content for the academy pages. Names, titles and bios are real creator copy, so they stay in Chinese in both languages.
const ASSET = `${import.meta.env.BASE_URL}assets/academy/`;

export const academyImg = (id: string) => `${ASSET}${id}.jpg`;
export const HERO_VIDEO = `${ASSET}hero.mp4`;
export const HERO_POSTER = `${ASSET}hero-poster.jpg`;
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
    fansWan: 386.5,
    bio: "跳跃视界签约导演。从 0 到 1，拍好你的第一部 AI 短片——拆解镜头语言与叙事节奏，带你把脑海里的画面，变成一部真正打动人的成片。",
    avatar: "be5032f4e1",
    topic: "从 0 到 1，拍好你的第一部 AI 短片",
    quote: "拆解镜头语言与叙事节奏，带你把脑海里的画面，变成一部真正打动人的成片。",
    role: "跳跃视界签约导演",
    tagLine: "跳跃视界签约导演",
  },
  {
    name: "嘉豪幻想局",
    fansWan: 214.6,
    bio: "AI 短剧导演 · 叙事结构专家。如何写出让人追下去的短剧故事？从结构到反转，讲透短剧剧本的钩子设计与情绪曲线。",
    avatar: "66ec2aa339",
    topic: "如何写出，让人追下去的短剧故事？",
    quote: "从结构到反转，讲透短剧剧本的钩子设计与情绪曲线，让每一集都停在观众想看的地方。",
    role: "AI 短剧导演 · 叙事结构专家",
    tagLine: "AI 短剧导演",
  },
  {
    name: "林小婉呀",
    fansWan: 151.0,
    bio: "抖音 1413.2 万获赞。千万赞账号的内容方法论——用数据复盘爆款逻辑，从选题到表达，教你找到属于自己的内容风格。",
    avatar: "ab79a5fca0",
    topic: "千万赞账号的内容方法论",
    quote: "用数据复盘爆款逻辑，从选题到表达，教你找到属于自己的内容风格。",
    role: "抖音 1413.2 万获赞",
    tagLine: "抖音 1413.2 万获赞",
  },
  {
    name: "B面人生",
    fansWan: 58.6,
    bio: "抖音粉丝 58.6 万。内容由 AI 构成，情感比真的还真——把 AI 账号做成一座乌托邦：38 条视频狂揽 549.5 万赞，主讲情感表达与账号调性塑造。",
    avatar: "8be08a6aaf",
    topic: "内容由 AI 构成，情感比真的还真",
    quote: "把 AI 账号做成一座乌托邦：38 条视频狂揽 549.5 万赞，主讲情感表达与账号调性塑造。",
    role: "抖音粉丝 58.6 万",
    tagLine: "抖音粉丝 58.6 万",
  },
  {
    name: "日行一善",
    fansWan: 96.2,
    bio: "抖音粉丝 96.2 万。AI 视频高级感的底层秘密——从影调、节奏到质感细节逐一拆解，帮你摆脱「一眼廉价」的 AI 感。",
    avatar: "1dfd256b83",
    topic: "AI 视频高级感的底层秘密",
    quote: "从影调、节奏到质感细节逐一拆解，帮你摆脱「一眼廉价」的 AI 感。",
    role: "抖音粉丝 96.2 万",
    tagLine: "抖音粉丝 96.2 万",
  },
  {
    name: "孙晨熙",
    fansWan: 45.8,
    bio: "声音课主讲 · 抖音粉丝 45.8 万。让作品「先声夺人」——6 节课系统讲透 AI 短剧的配音、音效与情绪声场设计。",
    avatar: "a3143a2b5b",
    topic: "让作品「先声夺人」",
    quote: "6 节课系统讲透 AI 短剧的配音、音效与情绪声场设计，让作品先声夺人。",
    role: "声音课主讲",
    tagLine: "抖音粉丝 45.8 万",
  },
  {
    name: "草帽小蔡",
    fansWan: 32.4,
    bio: "画面与导演主讲 · 抖音粉丝 32.4 万。从会操作，到会表达——24 节实战课覆盖构图、运镜、光影与导演思维。",
    avatar: "7c9077a220",
    topic: "从会操作，到会表达",
    quote: "24 节实战课覆盖构图、运镜、光影与导演思维，带学员完成从操作到表达的跃迁。",
    role: "画面与导演主讲",
    tagLine: "抖音粉丝 32.4 万",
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

/** Course catalog: 短视频 / 短剧 / 精英班 × 启航–登峰. */
export type CourseCategory = "short" | "drama" | "elite";
export type CourseLevel = "qihang" | "chengfeng" | "polang" | "dengfeng";
export type CatalogTag = "new" | "vip";
export interface CatalogCourse {
  title: string;
  mentor: string;
  cover: string;
  avatar: string;
  category: CourseCategory;
  level?: CourseLevel;
  tag?: CatalogTag;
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

export const CATALOG: CatalogCourse[] = [
  { title: "别再瞎选题！千万播放的内容早就有迹可循", mentor: "旧梦留声机", cover: "44235cf4a6", avatar: av("旧梦留声机"), category: "short", level: "qihang", tag: "new", detailGroup: "advanced", detailIndex: 2 },
  { title: "从 0 起号别走弯路！新手账号破局的第一把钥匙", mentor: "嘉豪幻想局", cover: "4f6b9990e8", avatar: av("嘉豪幻想局"), category: "short", level: "qihang", tag: "vip", detailGroup: "open", detailIndex: 3 },
  { title: "选题三步法：从热点到爆款脚本的最短路径", mentor: "旧梦留声机", cover: "66ec2aa339", avatar: av("旧梦留声机"), category: "short", level: "qihang", detailGroup: "open", detailIndex: 0 },
  { title: "首条视频就上热门？新号冷启动的五个动作", mentor: "林小婉呀", cover: "ab79a5fca0", avatar: av("林小婉呀"), category: "short", level: "qihang", tag: "new" },
  { title: "开箱即用的提示词库：从构图到转场的模板", mentor: "日行一善", cover: "1dfd256b83", avatar: av("日行一善"), category: "short", level: "qihang" },
  { title: "一周更新一条也能涨粉？内容节奏的底层逻辑", mentor: "草帽小蔡", cover: "498b493d13", avatar: av("草帽小蔡"), category: "short", level: "qihang", tag: "vip" },
  { title: "什么？梵高都开始\"接广告\"了", mentor: "嘉豪幻想局", cover: "c0986a2aa7", avatar: av("嘉豪幻想局"), category: "short", level: "qihang", tag: "vip", detailGroup: "open", detailIndex: 1 },
  { title: "别再靠灵感做视频！爆款选题库的批量生产术", mentor: "林小婉呀", cover: "321b144c3b", avatar: av("林小婉呀"), category: "short", level: "qihang", tag: "vip", detailGroup: "advanced", detailIndex: 1 },
  { title: "把\"不可能的想象\"变成 3930 万人围观的视觉故事", mentor: "旧梦留声机", cover: "d51f26559f", avatar: av("旧梦留声机"), category: "short", level: "chengfeng", detailGroup: "open", detailIndex: 0 },
  { title: "30 条视频捏出 151 万人追捧的奇幻宇宙", mentor: "林小婉呀", cover: "b2cc44fcca", avatar: av("林小婉呀"), category: "short", level: "chengfeng", detailGroup: "open", detailIndex: 4 },
  { title: "「内容由 AI 构成，但情感比真的还真。」", mentor: "B面人生", cover: "4a8834d0a6", avatar: av("B面人生"), category: "short", level: "chengfeng", detailGroup: "advanced", detailIndex: 0 },
  { title: "38 条视频狂揽 549.5 万赞，她把 AI 账号做成一座乌托邦", mentor: "B面人生", cover: "e897eed665", avatar: av("B面人生"), category: "short", level: "chengfeng", detailGroup: "advanced", detailIndex: 3 },
  { title: "为什么你的 AI 视频一眼就\"廉价\"？高级感的底层秘密", mentor: "日行一善", cover: "664c152b53", avatar: av("日行一善"), category: "short", level: "polang", detailGroup: "open", detailIndex: 2 },
  { title: "导演思维进阶：从\"会拍\"到\"会讲故事\"", mentor: "草帽小蔡", cover: "7a2cf95927", avatar: av("草帽小蔡"), category: "short", level: "polang", tag: "vip", detailGroup: "advanced", detailIndex: 6 },
  { title: "镜头语言进阶课：推拉摇移里的情绪设计", mentor: "草帽小蔡", cover: "498b493d13", avatar: av("草帽小蔡"), category: "short", level: "polang", tag: "vip", detailGroup: "advanced", detailIndex: 5 },
  { title: "光影与质感：AI 画面的电影感调色方法论", mentor: "日行一善", cover: "1dfd256b83", avatar: av("日行一善"), category: "short", level: "dengfeng", tag: "vip" },
  { title: "商业化进阶：从作品到商单的完整路径", mentor: "林小婉呀", cover: "ab79a5fca0", avatar: av("林小婉呀"), category: "short", level: "dengfeng", tag: "vip" },
  { title: "账号运营进阶：百万粉丝的系统化增长打法", mentor: "日行一善", cover: "0b2ee9066f", avatar: av("日行一善"), category: "short", level: "dengfeng", tag: "vip", detailGroup: "advanced", detailIndex: 7 },
  { title: "短剧编剧第一课：从梗概到分场的完整流程", mentor: "嘉豪幻想局", cover: "66ec2aa339", avatar: av("嘉豪幻想局"), category: "drama", level: "qihang", tag: "new", detailGroup: "open", detailIndex: 6 },
  { title: "剧本不是小说：短剧写作的思维转换", mentor: "嘉豪幻想局", cover: "c0986a2aa7", avatar: av("嘉豪幻想局"), category: "drama", level: "qihang", detailGroup: "open", detailIndex: 7 },
  { title: "漫剧入门：画面叙事的基本功", mentor: "林小婉呀", cover: "be5032f4e1", avatar: av("林小婉呀"), category: "drama", level: "qihang", detailGroup: "open", detailIndex: 5 },
  { title: "分镜进阶：用镜头讲完一个反转", mentor: "旧梦留声机", cover: "d51f26559f", avatar: av("旧梦留声机"), category: "drama", level: "chengfeng", tag: "vip" },
  { title: "多线叙事：支线与主线的编织术", mentor: "嘉豪幻想局", cover: "0b2ee9066f", avatar: av("嘉豪幻想局"), category: "drama", level: "chengfeng", tag: "vip" },
  { title: "钩子设计：让观众忍不住点开下一集", mentor: "林小婉呀", cover: "b2cc44fcca", avatar: av("林小婉呀"), category: "drama", level: "chengfeng" },
  { title: "短剧导演实战：从剧本到成片的全案拆解", mentor: "草帽小蔡", cover: "7a2cf95927", avatar: av("草帽小蔡"), category: "drama", level: "polang", tag: "vip" },
  { title: "角色一致性：系列短剧的生命线", mentor: "林小婉呀", cover: "321b144c3b", avatar: av("林小婉呀"), category: "drama", level: "polang", tag: "vip" },
  { title: "声音设计：情绪声场与配乐的情绪杠杆", mentor: "孙晨熙", cover: "6fa081cc0d", avatar: av("孙晨熙"), category: "drama", level: "polang", detailGroup: "advanced", detailIndex: 4 },
  { title: "短剧商业化：充值、分账与商单的变现实战", mentor: "B面人生", cover: "66ec2aa339", avatar: av("B面人生"), category: "drama", level: "dengfeng", tag: "vip" },
  { title: "数据复盘：用播放数据反哺下一部创作", mentor: "日行一善", cover: "664c152b53", avatar: av("日行一善"), category: "drama", level: "dengfeng", tag: "vip" },
  { title: "IP 孵化：从一部短剧到一个内容厂牌", mentor: "旧梦留声机", cover: "44235cf4a6", avatar: av("旧梦留声机"), category: "drama", level: "dengfeng", tag: "vip" },
];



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
  { title: "AIGC 创作大赛 · 赛事训练营", date: "11-20 15:00", verb: "live", cover: "activity-0", host: "旧梦留声机", avatar: "be5032f4e1", role: "赛事导师" },
  { title: "AIGC 训练营 · 大师直播课", date: "12-02 11:00", verb: "live", cover: "activity-1", badge: "官方", host: "嘉豪幻想局", avatar: "66ec2aa339", role: "直播主讲" },
  { title: "跳跃创作者 · 线下沙龙", date: "12-14 14:00", verb: "start", cover: "activity-2", host: "林小婉呀", avatar: "ab79a5fca0", role: "沙龙嘉宾" },
  { title: "新年创作马拉松 · 48 小时挑战", date: "01-01 00:00", verb: "start", cover: "activity-3", host: "B面人生", avatar: "8be08a6aaf", role: "挑战导师" },
  { title: "新手 7 天起号训练营 · 第三期", date: "12-08 10:00", verb: "camp", cover: "activity-4", host: "日行一善", avatar: "1dfd256b83", role: "训练营导师" },
  { title: "AI 短剧剧本工作坊 · 直播带练", date: "12-21 20:00", verb: "live", cover: "activity-5", host: "孙晨熙", avatar: "a3143a2b5b", role: "工作坊主讲" },
  { title: "AI 音乐视频专场 · 线上沙龙", date: "12-28 19:30", verb: "start", cover: "activity-6", host: "草帽小蔡", avatar: "7c9077a220", role: "沙龙主讲" },
  { title: "跳跃年度创作者大会", date: "01-10 14:00", verb: "start", cover: "activity-7", host: "旧梦留声机", avatar: "be5032f4e1", role: "大会嘉宾" },
];

// Content form for the filter. Every course in the source is a video course, so all start as "video".
export type CourseFormat = "graphic" | "video";

export type FeaturedTone = "hot" | "ticket" | "new";
export interface FeaturedCourse { title: string; desc: string; features: string[]; author: string; badge: string; badgeEn: string; tone: FeaturedTone; format: CourseFormat; learners: number; cover: string }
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
    cover: "featured-palette",
  },
];

export interface MasterClass { title: string; mentor: string; format: CourseFormat; learners: number; cover: string; avatar: string }
export const OPEN_COURSES: MasterClass[] = [
  { title: "把\"不可能的想象\"变成 3930 万人围观的视觉故事", mentor: "旧梦留声机", format: "video", learners: 23000, cover: "d51f26559f", avatar: "be5032f4e1" },
  { title: "什么？梵高都开始\"接广告\"了", mentor: "嘉豪幻想局", format: "video", learners: 18000, cover: "c0986a2aa7", avatar: "66ec2aa339" },
  { title: "为什么你的 AI 视频一眼就\"廉价\"？高级感的底层秘密", mentor: "日行一善", format: "video", learners: 12000, cover: "664c152b53", avatar: "1dfd256b83" },
  { title: "从 0 起号别走弯路！新手账号破局的第一把钥匙", mentor: "嘉豪幻想局", format: "video", learners: 9860, cover: "4f6b9990e8", avatar: "66ec2aa339" },
  { title: "30 条视频捏出 151 万人追捧的奇幻宇宙", mentor: "林小婉呀", format: "video", learners: 15000, cover: "b2cc44fcca", avatar: "ab79a5fca0" },
  { title: "漫剧入门：画面叙事的基本功", mentor: "林小婉呀", format: "video", learners: 9600, cover: "be5032f4e1", avatar: "ab79a5fca0" },
  { title: "短剧编剧第一课：从梗概到分场的完整流程", mentor: "嘉豪幻想局", format: "video", learners: 7600, cover: "66ec2aa339", avatar: "66ec2aa339" },
  { title: "剧本不是小说：短剧写作的思维转换", mentor: "嘉豪幻想局", format: "video", learners: 8200, cover: "c0986a2aa7", avatar: "66ec2aa339" },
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
  { title: "「内容由 AI 构成，但情感比真的还真。」", mentor: "B面人生", format: "video", learners: 8600, cover: "4a8834d0a6", avatar: "8be08a6aaf" },
  { title: "别再靠灵感做视频！爆款选题库的批量生产术", mentor: "林小婉呀", format: "video", learners: 7200, cover: "321b144c3b", avatar: "ab79a5fca0" },
  { title: "别再瞎选题！千万播放的内容早就有迹可循", mentor: "旧梦留声机", format: "video", learners: 6900, cover: "44235cf4a6", avatar: "be5032f4e1" },
  { title: "38 条视频狂揽 549.5 万赞，她把 AI 账号做成一座乌托邦", mentor: "B面人生", format: "video", learners: 5400, cover: "e897eed665", avatar: "8be08a6aaf" },
  { title: "声音设计：情绪声场与配乐的情绪杠杆", mentor: "孙晨熙", format: "video", learners: 4800, cover: "6fa081cc0d", avatar: "a3143a2b5b" },
  { title: "镜头语言进阶课：推拉摇移里的情绪设计", mentor: "草帽小蔡", format: "video", learners: 4300, cover: "498b493d13", avatar: "7c9077a220" },
  { title: "导演思维进阶：从\"会拍\"到\"会讲故事\"", mentor: "草帽小蔡", format: "video", learners: 3900, cover: "7a2cf95927", avatar: "7c9077a220" },
  { title: "账号运营进阶：百万粉丝的系统化增长打法", mentor: "日行一善", format: "video", learners: 3600, cover: "0b2ee9066f", avatar: "1dfd256b83" },
];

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

export type CourseGroup = "featured" | "open" | "advanced" | "activity" | "related";

export const courseHref = (group: CourseGroup, index: number) => `/academy/course?c=${group}-${index}`;

/** Prefer a linked detail course; otherwise open the demo course page. */
export function catalogCourseHref(course: CatalogCourse): string {
  if (course.detailGroup != null && typeof course.detailIndex === "number") {
    return courseHref(course.detailGroup, course.detailIndex);
  }
  return "/academy/course";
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
export const RELATED: RelatedCourse[] = [
  { title: "把\"不可能的想象\"变成 3930 万人围观的视觉故事", mentor: "旧梦留声机", cover: "d51f26559f", avatar: "be5032f4e1" },
  { title: "让 AI 替你讲故事", mentor: "嘉豪幻想局", cover: "0b2ee9066f", avatar: "66ec2aa339" },
  { title: "什么？梵高都开始\"接广告\"了", mentor: "林小婉呀", cover: "c0986a2aa7", avatar: "ab79a5fca0" },
  { title: "情感叙事入门：让观众为 AI 故事掉眼泪", mentor: "B面人生", cover: "e897eed665", avatar: "8be08a6aaf" },
];
