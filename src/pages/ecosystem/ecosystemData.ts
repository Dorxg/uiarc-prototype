export type AudienceType = "女频" | "男频" | "通用";
export type MarketType = "北美" | "国内" | "国外" | "东南亚" | "欧洲" | "全球";
export type ProjectStatus = "招募中" | "已签约" | "已结束";
export type CoopMode =
  | "算力补贴 + 分成"
  | "合作条件面议"
  | "保底"
  | "固定预算"
  | "收益分成"
  | "保底＋分成";

export interface EcosystemProject {
  id: string;
  title: string;
  audience: AudienceType;
  genre: string;
  market: MarketType;
  episodes: number;
  status: ProjectStatus;
  mode: CoopMode;
  cover: string;
  summary: string;
}

export interface EcosystemMetric {
  label: string;
  value: string;
  unit: string;
}

export interface EcosystemPillar {
  id: string;
  title: string;
  subtitle: string;
  detail: string;
}

const cosmos = (id: string) => `https://cdn.cosmos.so/${id}?format=jpeg&w=800`;

const COVERS = [
  cosmos("0827d2f6-19b1-42d0-bf01-f64b17912dae"),
  cosmos("2a6070f8-400a-465d-9fc9-47a6d76fabea"),
  cosmos("37918a16-047c-4533-993b-a80716f36ea6"),
  cosmos("13a7b675-3afc-4d0a-9b63-0f34941de73e"),
  cosmos("616ad42d-827f-47c3-b2ec-21d6e0ba9584"),
  cosmos("01a11edd-3196-75ef-8fa4-9caceef8c9b2"),
  cosmos("9a7c7de1-6ccf-4b01-bd7c-57a13948cad9"),
  cosmos("9c860abf-1256-4970-b48a-fee3ca4dcb39"),
  cosmos("9b5fc612-66f4-4030-807b-85e5f9f3dc15"),
  cosmos("275f60e7-39ec-4200-bbee-9d0adc281c79"),
  cosmos("de63c2e0-a068-4c18-8aaf-f4c5441ac9ff"),
  cosmos("fea7779a-6b53-488f-9a78-829e209ca804"),
];

export const ECOSYSTEM_PILLARS: EcosystemPillar[] = [
  {
    id: "netshort",
    title: "NetShort",
    subtitle: "海外短剧平台",
    detail: "直连北美、欧洲与东南亚主流海外短剧发行渠道，提供多语种本地化、投流投放与全球分账结算。",
  },
  {
    id: "news",
    title: "最新动态",
    subtitle: "短剧行业快讯",
    detail: "同步最新出海爆款榜、AI 短剧制作效率案例与平台月度分账战报，帮助团队把握题材窗口。",
  },
  {
    id: "opc",
    title: "OPC 扶持",
    subtitle: "一人一公司",
    detail: "面向独立 AI 创作者与微型工作室，提供最高 100% 算力补贴、标准化工作流模板与优先立项通道。",
  },
  {
    id: "policy",
    title: "最新政策",
    subtitle: "合作政策解读",
    detail: "支持算力补贴 + 分成、保底 + 分成、固定预算承制等多种合作方案，版权归属与结算周期透明可查。",
  },
];

export const ECOSYSTEM_METRICS: EcosystemMetric[] = [
  { label: "入驻企业", value: "526", unit: "家" },
  { label: "工作室", value: "112", unit: "家" },
  { label: "个人创作者", value: "1,083", unit: "人" },
  { label: "官方项目", value: "317", unit: "个" },
  { label: "新增剧本", value: "86", unit: "本" },
  { label: "新增承制", value: "33", unit: "个" },
  { label: "今日签约", value: "16", unit: "单" },
];

export const AUDIENCE_OPTIONS: AudienceType[] = ["女频", "男频", "通用"];
export const MARKET_OPTIONS: MarketType[] = ["北美", "国内", "国外", "东南亚", "欧洲", "全球"];
export const STATUS_OPTIONS: ProjectStatus[] = ["招募中", "已签约", "已结束"];
export const MODE_OPTIONS: CoopMode[] = [
  "算力补贴 + 分成",
  "合作条件面议",
  "保底",
  "固定预算",
  "收益分成",
  "保底＋分成",
];

export const ECOSYSTEM_PROJECTS: EcosystemProject[] = [
  {
    id: "p-1",
    title: "爱的回声",
    audience: "通用",
    genre: "都市",
    market: "国内",
    episodes: 80,
    status: "招募中",
    mode: "算力补贴 + 分成",
    cover: COVERS[0],
    summary: "都市情感长线短剧，需要稳定角色一致性与快节奏分镜交付，平台提供全周期算力补贴。",
  },
  {
    id: "p-2",
    title: "和离后我成了前夫的白月光",
    audience: "女频",
    genre: "古代言情",
    market: "国内",
    episodes: 32,
    status: "招募中",
    mode: "算力补贴 + 分成",
    cover: COVERS[1],
    summary: "古言强情绪反转题材，已备齐完整 32 集剧本与角色定妆参考，寻 AI 短剧承制团队。",
  },
  {
    id: "p-3",
    title: "转正后，我家老板一胎三崽",
    audience: "女频",
    genre: "职场",
    market: "北美",
    episodes: 26,
    status: "已签约",
    mode: "保底＋分成",
    cover: COVERS[2],
    summary: "面向北美市场的现代都市轻喜剧，已完成承制签约，进入批量镜头生成阶段。",
  },
  {
    id: "p-4",
    title: "乌龙抢婚之穷小子误闯婚礼",
    audience: "男频",
    genre: "都市",
    market: "国内",
    episodes: 50,
    status: "招募中",
    mode: "算力补贴 + 分成",
    cover: COVERS[3],
    summary: "高密度爽感喜剧节奏，适合 AI 短剧工坊流水线生产，提供官方剧本拆解支持。",
  },
  {
    id: "p-5",
    title: "末班车上的机器人",
    audience: "女频",
    genre: "科幻",
    market: "国内",
    episodes: 24,
    status: "已签约",
    mode: "固定预算",
    cover: COVERS[4],
    summary: "近未来都市治愈科幻短剧，风格偏暗调电影感，已完成制作团队匹配。",
  },
  {
    id: "p-6",
    title: "契约婚姻到期后",
    audience: "通用",
    genre: "都市",
    market: "国内",
    episodes: 48,
    status: "招募中",
    mode: "算力补贴 + 分成",
    cover: COVERS[5],
    summary: "现代都市双向奔赴题材，单集 90 秒竖屏，开放个人 OPC 与工作室联合承制。",
  },
  {
    id: "p-7",
    title: "离婚后，我创办了自己的律所",
    audience: "女频",
    genre: "职场",
    market: "北美",
    episodes: 36,
    status: "招募中",
    mode: "算力补贴 + 分成",
    cover: COVERS[6],
    summary: "北美女性成长逆袭赛道重点立项，NetShort 优先排期发行，支持英配口型对齐。",
  },
  {
    id: "p-8",
    title: "她从暗处归来",
    audience: "男频",
    genre: "都市",
    market: "国内",
    episodes: 56,
    status: "招募中",
    mode: "算力补贴 + 分成",
    cover: COVERS[7],
    summary: "暗黑悬疑复仇都市短剧，强光影视觉风格，招募擅长电影感运镜的创作者。",
  },
  {
    id: "p-9",
    title: "辞职后，我接手了老家的果园",
    audience: "通用",
    genre: "返乡",
    market: "国内",
    episodes: 42,
    status: "招募中",
    mode: "合作条件面议",
    cover: COVERS[8],
    summary: "轻喜剧田园治愈题材，画面质感清新自然，合作模式与周期可按团队体量面议。",
  },
  {
    id: "p-10",
    title: "失踪的继承人",
    audience: "女频",
    genre: "豪门",
    market: "北美",
    episodes: 45,
    status: "招募中",
    mode: "合作条件面议",
    cover: COVERS[9],
    summary: "北美豪门悬疑情感爆款结构，提供完整英文分集大纲与视觉情绪板。",
  },
  {
    id: "p-11",
    title: "危险盟约",
    audience: "男频",
    genre: "悬疑",
    market: "北美",
    episodes: 32,
    status: "招募中",
    mode: "合作条件面议",
    cover: COVERS[10],
    summary: "高张力暗战悬疑题材，偏美剧写实暗调，支持保底或混合分账方案面议。",
  },
  {
    id: "p-12",
    title: "荒野里的继承契约",
    audience: "女频",
    genre: "冒险",
    market: "北美",
    episodes: 40,
    status: "已签约",
    mode: "保底",
    cover: COVERS[11],
    summary: "荒野求生叠加家族继承博弈，已完成承制方签约，预计本季度上线北美。",
  },
  {
    id: "p-13",
    title: "被投毒后，华尔街千金不再留情",
    audience: "女频",
    genre: "豪门权势 · 复仇逆袭",
    market: "北美",
    episodes: 34,
    status: "招募中",
    mode: "算力补贴 + 分成",
    cover: COVERS[0],
    summary: "北美高转化豪门复仇短剧，首 3 集节奏密集，提供算力全额补贴与阶梯分账。",
  },
  {
    id: "p-14",
    title: "血腥婚礼游戏：BOSS竟然是我老婆",
    audience: "通用",
    genre: "超自然 · 恋爱情感",
    market: "北美",
    episodes: 35,
    status: "招募中",
    mode: "算力补贴 + 分成",
    cover: COVERS[2],
    summary: "超自然规则怪谈叠加反转爱情，视觉想象力空间大，非常适合 AI 特效表现。",
  },
  {
    id: "p-15",
    title: "最后一台守城机甲",
    audience: "男频",
    genre: "科幻",
    market: "北美",
    episodes: 44,
    status: "招募中",
    mode: "合作条件面议",
    cover: COVERS[4],
    summary: "硬核机甲末世题材，面向有 3D/AI 混合视效经验的工作室开放招募。",
  },
  {
    id: "p-16",
    title: "死无对证 Dead Woman Tells No Tales",
    audience: "通用",
    genre: "超自然 · 恋爱情感",
    market: "北美",
    episodes: 35,
    status: "招募中",
    mode: "算力补贴 + 分成",
    cover: COVERS[6],
    summary: "双语立项悬疑奇幻短剧，已完成英文母本定稿，欢迎 OPC 创作者带样片报名。",
  },
];
