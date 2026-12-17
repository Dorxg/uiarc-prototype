type L10n = { zh: string; en: string };

export type ContestStatus = "live" | "upcoming" | "ended";

export type Contest = {
  id: string;
  name: L10n;
  sponsor: L10n;
  status: ContestStatus;
  /** Prize pool in points. */
  prize: number;
  /** Live: days left to submit. Upcoming: days until start. Ended: days since close. Ignored when openEnded. */
  days: number;
  /** Long-running program with no fixed end date (e.g. the wild-creator plan). */
  openEnded?: boolean;
  entries: number;
  /** Hue of the generated cover (oklch). */
  hue: number;
  /** One-line brief shown on the card. */
  brief: L10n;
  /** Banner headline on the recent card, taken from the activity's own cover copy. */
  slogan: L10n;
  /** Banner sub-line under the headline. */
  sloganSub: L10n;
};

export const CONTEST_STATUS_ORDER: ContestStatus[] = ["live", "upcoming", "ended"];

/** Posters taken from the 飞书 activity doc; used as the card banner and the rules-page cover when present. */
export const CONTEST_POSTERS: Partial<Record<string, string>> = {
  "contest-mirror": new URL("../../assets/contest/banner-mirror.png", import.meta.url).href,
  "contest-wild": new URL("../../assets/contest/banner-wild.png", import.meta.url).href,
  "contest-stardom": new URL("../../assets/contest/banner-stardom.jpg", import.meta.url).href,
};

/** Rules page of a contest. */
export const contestRulesHref = (id: string) => `/contest/${id}/rules`;

/**
 * Source: 飞书「跳跃视界首页-赛事活动优化页面」
 * https://maiyamedia.feishu.cn/wiki/UnpGwQXpGiTBbkk8elgc2p1bn1b
 * Homepage recent strip lists these contests in a scrollable multi-row grid. Extra entries below HappyWan are prototype mocks.
 */
export const CONTESTS: Contest[] = [
  {
    id: "contest-stardom",
    name: { zh: "一跃成名", en: "Overnight Stardom" },
    sponsor: { zh: "跳跃视界", en: "Vistap" },
    status: "live",
    prize: 3500000,
    days: 7,
    entries: 4210,
    hue: 40,
    brief: {
      zh: "20 万+ 现金｜350 万+ 积分算力等你来拿。",
      en: "¥200,000+ cash and 3.5M+ compute points up for grabs.",
    },
    slogan: { zh: "20 万+ 现金", en: "¥200K+ Cash" },
    sloganSub: { zh: "350 万+ 积分算力等你来拿", en: "3.5M+ compute points up for grabs" },
  },
  {
    id: "contest-mirror",
    name: { zh: "「来，照个镜」AI创作大赛", en: "“Look in the Mirror” AI Contest" },
    sponsor: { zh: "跳跃视界", en: "Vistap" },
    status: "upcoming",
    prize: 500000,
    days: 5,
    entries: 0,
    hue: 210,
    brief: {
      zh: "双向的心意传递，才是点亮镜子的法术。总奖池 30,000 元现金 + 500,000 积分。",
      en: "Only two-way sincerity lights the mirror. ¥30,000 cash + 500,000 points.",
    },
    slogan: { zh: "「相由心生」", en: "“As the Heart, So the Face”" },
    sloganSub: { zh: "让心意入镜，让真身显形", en: "Let sincerity into the frame, let true selves appear" },
  },
  {
    id: "contest-wild",
    name: { zh: "野生创作者捕捉计划", en: "Wild Creator Capture Plan" },
    sponsor: { zh: "跳跃视界", en: "Vistap" },
    status: "live",
    prize: 1000,
    days: 0,
    openEnded: true,
    entries: 0,
    hue: 145,
    brief: {
      zh: "入驻即送积分，好作品月月有激励。从新芽创作者到跳跃学院导师。",
      en: "Join and get points; good work earns monthly rewards. From sprout to academy mentor.",
    },
    slogan: { zh: "「创作有回响」", en: "“Creation Echoes”" },
    sloganSub: { zh: "入驻即送积分，好作品月月有激励", en: "Points on joining; good work earns monthly rewards" },
  },
  {
    id: "contest-happywan",
    name: { zh: "HappyWan×跳跃视界 双赛道激励", en: "HappyWan × Vistap Dual-Track" },
    sponsor: { zh: "阿里云 HappyWan × 跳跃视界", en: "Alibaba Cloud HappyWan × Vistap" },
    status: "upcoming",
    prize: 200000,
    days: 14,
    entries: 0,
    hue: 300,
    brief: {
      zh: "一起 HappyWan，万物开捕，玩快乐。总奖池 8 万现金 + 20 万积分。",
      en: "Catch anything with HappyWan. ¥80,000 cash + 200,000 points.",
    },
    slogan: { zh: "「万物开捕」", en: "“Catch Everything”" },
    sloganSub: { zh: "好创意值得真金白银，好玩法值得更大舞台", en: "Great ideas earn real rewards; great play earns a bigger stage" },
  },
  // --- Mock extras for the homepage recent strip (prototype scroll fill) ---
  {
    id: "contest-seed",
    name: { zh: "种子计划 · 新人首片赛", en: "Seed Plan · First Film" },
    sponsor: { zh: "跳跃视界", en: "Vistap" },
    status: "live",
    prize: 80000,
    days: 21,
    entries: 1260,
    hue: 165,
    brief: {
      zh: "给还没发过片的创作者：完成第一条站内作品即可参赛。",
      en: "For creators without a published film yet: finish your first on-platform work to enter.",
    },
    slogan: { zh: "「第一条片子」", en: "“Your First Film”" },
    sloganSub: { zh: "入驻即赛，跑通创作闭环", en: "Join and compete; finish the first loop" },
  },
  {
    id: "contest-frame",
    name: { zh: "定格瞬间 · 单镜头挑战", en: "Fixed Frame · One-Shot Challenge" },
    sponsor: { zh: "跳跃视界", en: "Vistap" },
    status: "live",
    prize: 120000,
    days: 10,
    entries: 884,
    hue: 25,
    brief: {
      zh: "只用一个镜头讲完故事。禁止剪辑跳切，比的是调度与节奏。",
      en: "Tell the whole story in one shot. No jump cuts — staging and rhythm win.",
    },
    slogan: { zh: "「一镜到底」", en: "“One Take”" },
    sloganSub: { zh: "调度就是叙事", en: "Staging is storytelling" },
  },
  {
    id: "contest-echo",
    name: { zh: "回声短片 · 声音叙事周", en: "Echo Shorts · Sound Narrative Week" },
    sponsor: { zh: "跳跃视界 × 声境", en: "Vistap × Soundscape" },
    status: "upcoming",
    prize: 60000,
    days: 9,
    entries: 0,
    hue: 265,
    brief: {
      zh: "以声音为骨架的短片周：对白、环境声与配乐谁先讲故事。",
      en: "A week of shorts built on sound: dialogue, ambience and score take the lead.",
    },
    slogan: { zh: "「先听见」", en: "“Hear First”" },
    sloganSub: { zh: "画面跟上声音走", en: "Picture follows sound" },
  },
  {
    id: "contest-canvas",
    name: { zh: "画布开悟 · 工作流共创", en: "Canvas Awakening · Workflow Co-create" },
    sponsor: { zh: "跳跃视界", en: "Vistap" },
    status: "live",
    prize: 150000,
    days: 18,
    entries: 2031,
    hue: 195,
    brief: {
      zh: "公开分享可复用的画布工作流，评审看可学性与完成度。",
      en: "Share reusable canvas workflows; judging looks at teachability and finish.",
    },
    slogan: { zh: "「可复用」", en: "“Reusable”" },
    sloganSub: { zh: "把方法留在画布里", en: "Leave the method on the canvas" },
  },
  {
    id: "contest-night",
    name: { zh: "夜色分镜 · 都市夜景赛", en: "Night Boards · City Night Contest" },
    sponsor: { zh: "跳跃视界", en: "Vistap" },
    status: "ended",
    prize: 90000,
    days: 12,
    entries: 1577,
    hue: 280,
    brief: {
      zh: "只拍夜晚：霓虹、雨巷、末班车。已结束，可回看获奖作品。",
      en: "Nights only: neon, rainy alleys, last trains. Closed — winners are up.",
    },
    slogan: { zh: "「夜未央」", en: "“Night Unfinished”" },
    sloganSub: { zh: "城市灯火里的短故事", en: "Short stories in city light" },
  },
  {
    id: "contest-pulse",
    name: { zh: "节拍短剧 · 60 秒连载", en: "Pulse Drama · 60s Serial" },
    sponsor: { zh: "跳跃视界", en: "Vistap" },
    status: "live",
    prize: 220000,
    days: 30,
    entries: 3422,
    hue: 12,
    brief: {
      zh: "每周更新一集、每集 60 秒，连载节奏与人设一致性是关键。",
      en: "One 60-second episode a week; pacing and character consistency are the keys.",
    },
    slogan: { zh: "「下一集」", en: "“Next Episode”" },
    sloganSub: { zh: "短到一分钟，长到一季", en: "A minute long, a season deep" },
  },
  {
    id: "contest-pet",
    name: { zh: "萌宠拟人 · 它的一天", en: "Pet Persona · A Day in Their Life" },
    sponsor: { zh: "跳跃视界", en: "Vistap" },
    status: "upcoming",
    prize: 50000,
    days: 20,
    entries: 0,
    hue: 55,
    brief: {
      zh: "把你家萌宠拍成主角：拟人剧情、日常喜剧均可。",
      en: "Make your pet the lead: anthropomorphic plots or everyday comedy.",
    },
    slogan: { zh: "「它说了算」", en: "“They Call the Shots”" },
    sloganSub: { zh: "拟人、不虐宠、正向收尾", en: "Persona OK · no cruelty · positive ending" },
  },
  {
    id: "contest-lore",
    name: { zh: "志怪新编 · 冷门篇目改写", en: "Strange Tales Retold" },
    sponsor: { zh: "跳跃视界", en: "Vistap" },
    status: "ended",
    prize: 110000,
    days: 5,
    entries: 966,
    hue: 320,
    brief: {
      zh: "只改一条设定，让古典志怪在当代语境里重新显形。",
      en: "Change one setting and let a classical tale reappear in a contemporary frame.",
    },
    slogan: { zh: "「一改即新」", en: "“One Change, New Tale”" },
    sloganSub: { zh: "冷门篇目优先", en: "Obscure tales preferred" },
  },
  {
    id: "contest-teach",
    name: { zh: "教程周 · 把法术写清楚", en: "Tutorial Week · Write the Spell Down" },
    sponsor: { zh: "跳跃学院", en: "Vistap Academy" },
    status: "live",
    prize: 70000,
    days: 14,
    entries: 541,
    hue: 130,
    brief: {
      zh: "三分钟以上教学片：选题、模型、提示词、一致性、成片都要讲到。",
      en: "Tutorials of 3 minutes+: topic, model, prompts, consistency and final cut.",
    },
    slogan: { zh: "「照着做」", en: "“Follow Along”" },
    sloganSub: { zh: "别人看完能复现", en: "Viewers can reproduce it" },
  },
];

/** Prototype leaderboard for the featured live contest. */
export const LEADERBOARD = [
  { name: { zh: "林晓舟", en: "Lin Xiaozhou" }, title: { zh: "墨色长安", en: "Ink Chang'an" }, score: 9821 },
  { name: { zh: "周衡", en: "Zhou Heng" }, title: { zh: "山河入梦", en: "Rivers in a dream" }, score: 9406 },
  { name: { zh: "苏晴", en: "Su Qing" }, title: { zh: "灯下折扇", en: "Fan under lamplight" }, score: 8917 },
  { name: { zh: "陈可", en: "Chen Ke" }, title: { zh: "雨夜茶馆", en: "Teahouse in the rain" }, score: 8560 },
  { name: { zh: "我", en: "Me" }, title: { zh: "竹影归途", en: "Bamboo shadows home" }, score: 7312 },
];
