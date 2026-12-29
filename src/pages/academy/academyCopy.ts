import { pointsCostOf, type CourseAccess, type MemberPlan } from "./academyData";

export type Lang = "zh" | "en";

const compact = (n: number, lang: Lang) =>
  lang === "zh"
    ? n >= 10000
      ? `${(n / 10000).toFixed(1)} 万`
      : n.toLocaleString("zh-CN")
    : new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

/** Display names aligned with VipPage plan cards. */
export const PLAN_LABEL: Record<Lang, Record<MemberPlan, string>> = {
  zh: { basic: "Basic", pro: "Pro", creator: "Creator" },
  en: { basic: "Basic", pro: "Pro", creator: "Creator" },
};

export const COPY = {
  zh: {
    // Home — structure aligned with tiaoyue-academy-share.html
    heroKicker: "头部MCN 麦芽传媒 联合打造",
    heroLabel: "跳跃学院 · 创作者成长计划",
    heroTitle: "灵感该出道了，爆款等你来拍",
    heroLead: "与全国头部MCN同行，为你的表达造一所学院。",
    mentorsTitle: "学院导师团",
    mentorsSub: "大师已就位，进阶一触即发",
    hotTitle: "热门课程",
    ladderTitle: "AI成长集训营",
    pathTitle: "学习路径",
    pathSub: "按阶段顺序学习，上手最快",
    plazaTitle: "课程广场",
    myTitle: "我的课程",
    unlockedTitle: "已解锁课程",
    unlockedEmpty: "还没有解锁的课程，解锁后会出现在这里。",
    unlockedBrowse: "去课程广场看看",
    favoritesTitle: "我的收藏",
    favoritesEmpty: "还没有收藏的课程，遇到喜欢的课可以先收藏。",
    recruit: "导师招募",
    recruitQrAlt: "导师招募二维码",
    recruitQrLine1: "扫码联系学院小助手",
    recruitQrLine2: "申请成为签约导师",
    fans: (wan: number) => `抖音粉丝 ${wan.toFixed(1)} 万`,
    activitiesTitle: "活动预告",
    activitiesPrev: "上一页",
    activitiesNext: "下一页",
    activitiesDemo: "演示数量",
    activitiesPage: (current: number, total: number) => `${current} / ${total}`,
    activityVerb: { live: "开播", start: "开始", camp: "开营" },
    activityReserve: "预约参与",
    coursesTitle: "课程体系",
    historyTitle: "我看过的",
    historyProgress: (pct: number) => `已看 ${pct}%`,
    tabs: { featured: "大师精选课", open: "大师公开课", advanced: "大师进阶课" },
    categories: { short: "短视频", drama: "短剧", elite: "创作者课堂", camp: "训练营" },
    categorySub: {
      short: "头部 MCN 联合",
      drama: "TOP 机构开发",
      elite: "导演亲授",
      camp: "实操带练",
    },
    tagNew: "新课",
    tagVip: "会员",
    more: "展示更多",
    filter: { label: "内容形式", all: "全部", graphic: "图文", video: "视频", empty: "这一类内容暂时还没有。" },
    catalogEmpty: "这一级课程暂时还没有。",
    required: { title: "创作者必修", sub: "这一级的主线，建议按顺序学完" },
    elective: { title: "创作者选修", sub: "按兴趣和需要挑着学" },
    courseCount: (n: number) => `${n} 门`,
    enroll: "立即学习",
    goLearn: "前往学习",
    startLearn: "开始学习",
    memberTag: "会员",
    courseUnlockTag: "需解锁",
    enrollMember: "开通会员",
    enrollMemberPlan: (plan: string) => `开通 ${plan}`,
    enrollCourse: "解锁课程",
    enrollFreeUnlock: "免费解锁",
    enrollPoints: "积分兑换",
    enrollPointsCost: (n: number) => `积分兑换 ${n.toLocaleString("zh-CN")}`,
    enrollUpgrade: "升级会员",
    memberGateTitle: "会员专享内容",
    courseGateTitle: "课程待解锁",
    memberGateLead: "开通会员后即可观看完整课程",
    memberGateLeadPlan: (plan: string) => `开通 ${plan} 及以上会员即可观看完整课程`,
    courseGateLead: "开通本课程即可观看完整内容",
    courseGateLeadPlan: (plan: string) => `${plan} 及以上会员可解锁本课程`,
    courseGateLeadMember: (left: number, total: number) =>
      `会员可免费解锁本课程，本月剩余 ${left} / ${total} 次`,
    courseGateLeadMemberPlan: (plan: string, left: number, total: number) =>
      `${plan} 及以上会员可免费解锁，本月剩余 ${left} / ${total} 次`,
    courseGateLeadExhausted: "免费次数已用完，可用积分兑换或升级会员",
    courseGateLeadExhaustedCost: (n: number) =>
      `免费次数已用完，可用 ${n.toLocaleString("zh-CN")} 积分兑换或升级会员`,
    courseGateLeadNonMember: (total: number) => `开通会员后可免费解锁本课程（每月 ${total} 次）`,
    courseGateLeadNonMemberPlan: (plan: string, total: number) =>
      `开通 ${plan} 及以上会员后可免费解锁（每月 ${total} 次）`,
    tipUnlockCourse: "已免费解锁本课程（原型）",
    tipUnlockPoints: "已用积分兑换本课程（原型）",
    tipUnlockPointsCost: (n: number) => `已消耗 ${n.toLocaleString("zh-CN")} 积分兑换本课程（原型）`,
    tipUnlockExhausted: "本月免费解锁次数已用完",
    pointsConfirmTitle: "确认积分兑换",
    pointsConfirmHint: (n: number) =>
      `将消耗 ${n.toLocaleString("zh-CN")} 积分解锁本课程（原型演示，不实际扣费）。确认继续？`,
    pointsConfirmCancel: "取消",
    pointsConfirmOk: "确认兑换",
    demoLabel: "门禁演示",
    demoGuest: "未开通",
    demoFreeUnlock: "免费解锁",
    demoExhausted: "次数用完",
    demoUnlocked: "已解锁",
    learners: (n: number) => (n >= 10000 ? `${compact(n, "zh")} 人在学` : `${n} 人在学`),
    // Detail
    tipStart: "课程播放尚未接入（原型）",
    tipPlay: "试看播放尚未接入（原型）",
    crumbHome: "跳跃学院",
    crumbOpen: "大师公开课",
    back: "返回学院",
    readMore: "展开更多",
    readLess: "收起",
    freeOpen: "免费公开课",
    lessonsMeta: (n: number, hours: number) => `${n} 课时 · 约 ${hours} 小时`,
    lessonsOnly: (n: number) => `${n} 课时`,
    draftBadge: "草稿",
    learnedMeta: (n: number) => `${n.toLocaleString("zh-CN")} 人学过`,
    ratingMeta: (n: number) => `${n} 分`,
    reviewsMeta: (n: number) => `${n} 条评论`,
    play: "播放试看",
    save: "收藏",
    saved: "已收藏",
    share: "分享",
    shareCopied: "链接已复制",
    tabChapters: "章节目录",
    tabIntro: "课程介绍",
    tabComments: (n: number) => `评论 ${n}`,
    chapterCount: (n: number) => `${n} 节课`,
    free: "免费",
    locked: "需开通课程",
    introLearn: "你将学到什么",
    introAudience: "适合谁学",
    introRequirement: "课程要求",
    reviewsCount: (n: number) => `${n} 条评价`,
    stars: (n: number) => `${n} 星`,
    helpful: "有帮助",
    reply: "回复",
    mentorReply: "讲师回复",
    sideInfo: "课程信息",
    sideRating: (rate: number, good: number) => `${rate} 分 · 好评率 ${good}%`,
    sideIncludes: "课程包含",
    sideIncludesMethod: "完整方法论",
    sideMentor: "讲师",
    follow: "关注",
    following: "已关注",
    offerTitle: "选择适合你的学习方式",
    offerRecommended: "推荐 · 开通即赠本课",
    offerPlanPlus: (plan: string, points: string) => `${plan} + ${points} 积分`,
    offerPlanLead: (plan: string, points: string) => `赠本课 · 1个月${plan} + ${points} 积分`,
    offerPerksTitle: "专享权益",
    offerPerkLessons: (n: number) => `${n} 课时系列课，开通会员即赠`,
    offerPerkCanvas: "完整画布工程，一键复制",
    offerPerkForever: "永久课程有效期",
    offerPerkInstant: "会员权益，购买后立即生效",
    offerPerkPoints: "会员积分，即时到账",
    offerCta: "开通会员免费学",
    offerNote: "虚拟内容，购买后不支持退款",
    offerPlanPro: "进阶版会员",
    offerPlanMax: "高级版会员",
    hotSold: (n: number) => `已售 ${n.toLocaleString("zh-CN")}`,
    hotPerk: "开通会员即赠本课",
    hotPriceWas: "¥199",
    hotPriceMember: "会员 0 元",
    hotCta: "开通会员",
    related: "相关课程",
  },
  en: {
    heroKicker: "Built with top MCN Maiya Media",
    heroLabel: "Tiaoyue Academy · Creator growth",
    heroTitle: "Your sparks are ready to debut. Go make the hit.",
    heroLead: "Learn alongside top MCNs — an academy built for your voice.",
    mentorsTitle: "Academy mentors",
    mentorsSub: "Masters are ready. Level up in one tap.",
    hotTitle: "Popular courses",
    ladderTitle: "AI growth bootcamp",
    pathTitle: "Learning path",
    pathSub: "Learn stage by stage — the fastest way up",
    plazaTitle: "Course plaza",
    myTitle: "My courses",
    unlockedTitle: "Unlocked courses",
    unlockedEmpty: "Nothing unlocked yet. Courses you unlock will show up here.",
    unlockedBrowse: "Browse the course plaza",
    favoritesTitle: "My favorites",
    favoritesEmpty: "No saved courses yet.",
    recruit: "Become a mentor",
    recruitQrAlt: "QR code for mentor applications",
    recruitQrLine1: "Scan to contact the academy desk",
    recruitQrLine2: "Apply to become a signed mentor",
    fans: (wan: number) => `${compact(wan * 10000, "en")} followers`,
    activitiesTitle: "Upcoming events",
    activitiesPrev: "Previous",
    activitiesNext: "Next",
    activitiesDemo: "Demo count",
    activitiesPage: (current: number, total: number) => `${current} / ${total}`,
    activityVerb: { live: "Live", start: "Starts", camp: "Camp opens" },
    activityReserve: "Reserve",
    coursesTitle: "Course tracks",
    historyTitle: "Watch history",
    historyProgress: (pct: number) => `${pct}% watched`,
    tabs: { featured: "Featured courses", open: "Open classes", advanced: "Advanced classes" },
    categories: { short: "Shorts", drama: "Drama", elite: "Creator Studio", camp: "Bootcamps" },
    categorySub: {
      short: "Top MCN collab",
      drama: "TOP studio-built",
      elite: "Director-led",
      camp: "Hands-on",
    },
    tagNew: "New",
    tagVip: "Members",
    more: "Show more",
    filter: { label: "Content format", all: "All", graphic: "Graphic", video: "Video", empty: "Nothing in this format yet." },
    catalogEmpty: "No courses at this level yet.",
    required: { title: "Creator Core", sub: "The core path for this level, best taken in order" },
    elective: { title: "Creator Electives", sub: "Pick what fits your work" },
    courseCount: (n: number) => (n === 1 ? "1 course" : `${n} courses`),
    enroll: "Start learning",
    goLearn: "Go to learn",
    startLearn: "Start learning",
    memberTag: "Members",
    courseUnlockTag: "Unlock",
    enrollMember: "Get membership",
    enrollMemberPlan: (plan: string) => `Get ${plan}`,
    enrollCourse: "Unlock course",
    enrollFreeUnlock: "Unlock free",
    enrollPoints: "Redeem with points",
    enrollPointsCost: (n: number) => `Redeem ${n.toLocaleString("en-US")} pts`,
    enrollUpgrade: "Upgrade plan",
    memberGateTitle: "Members only",
    courseGateTitle: "Course locked",
    memberGateLead: "Upgrade to watch the full course",
    memberGateLeadPlan: (plan: string) => `Get ${plan} or higher to watch the full course`,
    courseGateLead: "Unlock this course to watch the full content",
    courseGateLeadPlan: (plan: string) => `${plan} or higher can unlock this course`,
    courseGateLeadMember: (left: number, total: number) =>
      `Members can unlock this course free. ${left} / ${total} left this month`,
    courseGateLeadMemberPlan: (plan: string, left: number, total: number) =>
      `${plan} or higher can unlock free. ${left} / ${total} left this month`,
    courseGateLeadExhausted: "No free unlocks left. Redeem with points or upgrade your plan",
    courseGateLeadExhaustedCost: (n: number) =>
      `No free unlocks left. Redeem with ${n.toLocaleString("en-US")} pts or upgrade`,
    courseGateLeadNonMember: (total: number) => `Get membership to unlock free (${total} per month)`,
    courseGateLeadNonMemberPlan: (plan: string, total: number) =>
      `Get ${plan} or higher to unlock free (${total} per month)`,
    tipUnlockCourse: "Course unlocked free (prototype)",
    tipUnlockPoints: "Course redeemed with points (prototype)",
    tipUnlockPointsCost: (n: number) => `Spent ${n.toLocaleString("en-US")} pts to unlock (prototype)`,
    tipUnlockExhausted: "No free unlocks left this month",
    pointsConfirmTitle: "Confirm points redeem",
    pointsConfirmHint: (n: number) =>
      `This will spend ${n.toLocaleString("en-US")} points to unlock this course (prototype — no real charge). Continue?`,
    pointsConfirmCancel: "Cancel",
    pointsConfirmOk: "Confirm redeem",
    demoLabel: "Gate demo",
    demoGuest: "Guest",
    demoFreeUnlock: "Free unlock",
    demoExhausted: "No quota",
    demoUnlocked: "Unlocked",
    learners: (n: number) => `${compact(n, "en")} learning`,
    tipStart: "Course playback not connected yet (prototype)",
    tipPlay: "Preview playback not connected yet (prototype)",
    crumbHome: "Jump academy",
    crumbOpen: "Open classes",
    back: "Back to academy",
    readMore: "Show more",
    readLess: "Show less",
    freeOpen: "Free open class",
    lessonsMeta: (n: number, hours: number) => `${n} lessons · about ${hours} hours`,
    lessonsOnly: (n: number) => `${n} lessons`,
    draftBadge: "Draft",
    learnedMeta: (n: number) => `${n.toLocaleString("en-US")} learners`,
    ratingMeta: (n: number) => `${n} rating`,
    reviewsMeta: (n: number) => `${n} reviews`,
    play: "Play preview",
    save: "Save",
    saved: "Saved",
    share: "Share",
    shareCopied: "Link copied",
    tabChapters: "Chapters",
    tabIntro: "About",
    tabComments: (n: number) => `Reviews ${n}`,
    chapterCount: (n: number) => `${n} lessons`,
    free: "Free",
    locked: "Enroll to unlock",
    introLearn: "What you will learn",
    introAudience: "Who it is for",
    introRequirement: "Requirements",
    reviewsCount: (n: number) => `${n} reviews`,
    stars: (n: number) => `${n} star`,
    helpful: "Helpful",
    reply: "Reply",
    mentorReply: "Mentor reply",
    sideInfo: "Course info",
    sideRating: (rate: number, good: number) => `${rate} rating · ${good}% positive`,
    sideIncludes: "Included",
    sideIncludesMethod: "Complete methodology",
    sideMentor: "Mentor",
    follow: "Follow",
    following: "Following",
    offerTitle: "Choose how you want to learn",
    offerRecommended: "Recommended · includes this course",
    offerPlanPlus: (plan: string, points: string) => `${plan} + ${points} credits`,
    offerPlanLead: (plan: string, points: string) => `Includes this course · 1 month ${plan} + ${points} credits`,
    offerPerksTitle: "Member perks",
    offerPerkLessons: (n: number) => `${n}-lesson series free with membership`,
    offerPerkCanvas: "Full canvas projects, one-click copy",
    offerPerkForever: "Lifetime course access",
    offerPerkInstant: "Member benefits start right away",
    offerPerkPoints: "Credits credited instantly",
    offerCta: "Join free with membership",
    offerNote: "Digital goods — no refunds after purchase",
    offerPlanPro: "Pro membership",
    offerPlanMax: "Max membership",
    hotSold: (n: number) => `${n.toLocaleString("en-US")} sold`,
    hotPerk: "Free with membership",
    hotPriceWas: "¥199",
    hotPriceMember: "Members ¥0",
    hotCta: "Join membership",
    related: "Related courses",
  },
} as const;

export type Copy = (typeof COPY)["zh"] | (typeof COPY)["en"];

export type GateAction = "vip" | "free-unlock" | "points";

export type GateButton = {
  label: string;
  action: GateAction;
  variant: "primary" | "secondary";
};

export type GateView = {
  title: string;
  lead: string;
  badge: string;
  /** One button when free unlock remains; two when quota is empty (points + upgrade). */
  buttons: GateButton[];
};

export type GateViewerContext = {
  paid: boolean;
  plan: MemberPlan;
  unlockLeft: number;
  unlockTotal: number;
  eligible: boolean;
};

/** Resolve gate copy for a course access rule and the current viewer. */
export function gateCopy(copy: Copy, lang: Lang, access: CourseAccess, viewer?: GateViewerContext): GateView {
  const plan = access.minPlan ? PLAN_LABEL[lang][access.minPlan] : undefined;
  if (access.kind === "course") {
    const total = viewer?.unlockTotal ?? 0;
    const left = viewer?.unlockLeft ?? 0;
    const courseBadge = plan ?? copy.courseUnlockTag;
    if (viewer?.eligible && left > 0) {
      return {
        title: copy.courseGateTitle,
        lead: plan ? copy.courseGateLeadMemberPlan(plan, left, total) : copy.courseGateLeadMember(left, total),
        badge: courseBadge,
        buttons: [{ label: copy.enrollFreeUnlock, action: "free-unlock", variant: "primary" }],
      };
    }
    if (viewer?.eligible && left <= 0) {
      const cost = pointsCostOf(access) ?? 1000;
      return {
        title: copy.courseGateTitle,
        lead: copy.courseGateLeadExhaustedCost(cost),
        badge: courseBadge,
        buttons: [
          { label: copy.enrollPointsCost(cost), action: "points", variant: "primary" },
          { label: copy.enrollUpgrade, action: "vip", variant: "secondary" },
        ],
      };
    }
    const nonMemberTotal = viewer?.paid ? total : Math.max(total, 3);
    return {
      title: copy.courseGateTitle,
      lead: plan
        ? copy.courseGateLeadNonMemberPlan(plan, nonMemberTotal || 3)
        : copy.courseGateLeadNonMember(nonMemberTotal || 3),
      badge: courseBadge,
      buttons: [
        {
          label: plan ? copy.enrollMemberPlan(plan) : copy.enrollMember,
          action: "vip",
          variant: "primary",
        },
      ],
    };
  }
  return {
    title: copy.memberGateTitle,
    lead: plan ? copy.memberGateLeadPlan(plan) : copy.memberGateLead,
    badge: plan ?? copy.memberTag,
    buttons: [
      {
        label: plan ? copy.enrollMemberPlan(plan) : copy.enrollMember,
        action: "vip",
        variant: "primary",
      },
    ],
  };
}
