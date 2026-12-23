import { HOME_EN, HOME_ZH, type HomeMessages } from "./home-messages";

export type AppLocale =
  | "en"
  | "zh-CN"
  | "zh-TW"
  | "ja"
  | "ko"
  | "es"
  | "pt-BR"
  | "id";

export type MessageTree = {
  brand: string;
  navAria: string;
  group: { create: string; mine: string; learn: string };
  nav: {
    home: string;
    film: string;
    marketing: string;
    short: string;
    redraw: string;
    canvas: string;
    script: string;
    asset: string;
    space: string;
    team: string;
    academy: string;
    contest: string;
    overseas: string;
    orders: string;
    scriptWrite: string;
  };
  navTag: {
    academy: string;
    contest: string;
    overseas: string;
  };
  top: {
    more: string;
    claimPoints: string;
    handbook: string;
    helpCenter: string;
    pointsAria: string;
    vip: string;
    vipTag: string;
    login: string;
    contact: string;
    contactTitle: string;
    contactHint: string;
    contactSub: string;
    contactClose: string;
    contactBadge: string;
    contactLead: string;
    contactLeadAccent: string;
    contactLeadSuffix: string;
    contactTagline: string;
    contactQrHint: string;
    contactQrSub: string;
    contactClaim: string;
    contactDone: string;
    contactDismiss: string;
    contactPerksLabel: string;
    contactPerks: readonly { title: string; desc: string }[];
    notify: string;
    closeVip: string;
  };
  account: {
    name: string;
    userId: string;
    plan: string;
    planFree: string;
    joinVip: string;
    freeHint: string;
    pointsTitle: string;
    expiresKey: string;
    vip: string;
    profile: string;
    settings: string;
    orders: string;
    watermark: string;
    invite: string;
    feedback: string;
    support: string;
  };
  footer: {
    joinGroup: string;
    business: string;
    about: string;
    social: string;
    socialItems: {
      wechatOfficial: string;
      wechatGroup: string;
      xiaohongshu: string;
      douyin: string;
    };
  };
  notify: {
    all: string;
    unread: string;
    filterAria: string;
    n1Title: string;
    n1Desc: string;
    n1Time: string;
    n2Title: string;
    n2Desc: string;
    n2Time: string;
    n3Title: string;
    n3Desc: string;
    n3Time: string;
  };
  theme: {
    toDark: string;
    toLight: string;
    dark: string;
    light: string;
  };
  userMenu: {
    title: string;
    close: string;
    status: string;
    theme: string;
    available: string;
    busy: string;
    away: string;
    light: string;
    dark: string;
    system: string;
    signOut: string;
    signingOut: string;
    menuAria: string;
    editName: string;
    copyId: string;
    copiedId: string;
    switchIdentity: string;
    personalAccount: string;
    createTeam: string;
    createTeamHint: string;
    personalTag: string;
    personalSpace: string;
    switchTenant: string;
    teamTag: string;
    teamSection: string;
    tenantSection: string;
    currentTenant: string;
    personalUuid: string;
    teamUuid: string;
  };
  login: {
    close: string;
    asideLead: string;
    bannersAria: string;
    banners: { id: string; title: string; lead: string; tag?: string }[];
    title: string;
    lead: string;
    email: string;
    placeholder: string;
    invalidEmail: string;
    code: string;
    codePlaceholder: string;
    codeHintBefore: string;
    codeHintLink: string;
    codeHintAfter: string;
    invalidCode: string;
    continueEmail: string;
    or: string;
    google: string;
    apple: string;
    footBefore: string;
    terms: string;
    footAnd: string;
    privacy: string;
    footAfter: string;
    /* Mainland (zh) phone login copy. */
    tabWechat: string;
    tabPhone: string;
    phone: string;
    phonePlaceholder: string;
    invalidPhone: string;
    smsCode: string;
    smsPlaceholder: string;
    sendCode: string;
    resendIn: string;
    invalidSms: string;
    referral: string;
    referralPlaceholder: string;
    autoRegister: string;
    loginBtn: string;
    wechatHint: string;
    agreeBefore: string;
    userAgreement: string;
    privacyPolicy: string;
    aiRules: string;
  };
  home: HomeMessages;
};

const zhCN: MessageTree = {
  brand: "跳跃视界",
  navAria: "一级导航",
  group: { create: "创作", mine: "我的", learn: "发现" },
  nav: {
    home: "创作",
    film: "短剧工坊",
    marketing: "营销工坊",
    short: "视频生成",
    redraw: "转绘",
    canvas: "无限画布",
    script: "剧本创作",
    asset: "素材库",
    space: "项目资源",
    team: "团队协作",
    academy: "跳跃学院",
    contest: "官方赛事",
    overseas: "生态合作",
    orders: "接单广场",
    scriptWrite: "写剧本",
  },
  navTag: {
    academy: "名导亲授",
    contest: "进行中",
    overseas: "短剧/OPC",
  },
  top: {
    more: "更多",
    claimPoints: "领免费积分",
    handbook: "使用手册",
    helpCenter: "帮助中心",
    pointsAria: "积分 {points}，开通会员",
    vip: "开通会员",
    vipTag: "限时赠积分",
    login: "登陆领积分",
    contact: "联系我们",
    contactTitle: "联系我们",
    contactHint: "扫码添加企微",
    contactSub: "获取帮助",
    contactClose: "关闭",
    contactBadge: "新人限定",
    contactLead: "你的新人",
    contactLeadAccent: "专属礼包",
    contactLeadSuffix: "已备好",
    contactTagline: "不讲虚的，全是能直接上手的实操干货！",
    contactQrHint: "扫码添加企微",
    contactQrSub: "领取这份新人礼包",
    contactClaim: "先登录再领取",
    contactDone: "好的",
    contactDismiss: "稍后再说",
    contactPerksLabel: "礼包包含",
    contactPerks: [
      { title: "《AI 创作基础课》", desc: "从按钮讲到出片实现" },
      { title: "《3天 AIGC 训练营》", desc: "Day1 出图、Day2 生视频、Day3 出成片" },
      { title: "千万级爆款提示词模板包", desc: "多套可直接套用公式 + 拆解 PDF" },
      { title: "社群 1v1 陪跑", desc: "省积分、避坑、选方向、专属折扣" },
    ],
    notify: "通知",
    closeVip: "关闭会员页",
  },
  account: {
    name: "用户0123",
    userId: "6f1c8e2a-4b7d-4e9a-9c3f-2d8a5b1e7f40",
    plan: "月度体验版",
    planFree: "免费版",
    joinVip: "开通会员",
    freeHint: "开通会员，解锁更多积分与权益",
    pointsTitle: "剩余积分",
    expiresKey: "有效期至",
    vip: "升级会员",
    profile: "个人中心",
    settings: "账号设置",
    orders: "订单与发票",
    watermark: "AI 水印设置",
    invite: "邀请奖励",
    feedback: "用户反馈",
    support: "联系客服",
  },
  footer: {
    joinGroup: "加入官方群",
    business: "商务合作",
    about: "关于我们",
    social: "社交媒体",
    socialItems: {
      wechatOfficial: "微信公众号",
      wechatGroup: "微信群",
      xiaohongshu: "小红书",
      douyin: "抖音",
    },
  },
  notify: {
    all: "全部",
    unread: "未读",
    filterAria: "筛选通知",
    n1Title: "会员限时 7.3 折即将结束",
    n1Desc: "今日内开通季度会员可享折扣，积分同步加赠。",
    n1Time: "刚刚",
    n2Title: "创作者扶持计划开放报名",
    n2Desc: "优质创作者可获流量扶持与积分激励。",
    n2Time: "1 小时前",
    n3Title: "短剧生成已完成",
    n3Desc: "《夜色漫步》成片已就绪，可前往空间查看。",
    n3Time: "昨天",
  },
  theme: {
    toDark: "切换到深色模式",
    toLight: "切换到浅色模式",
    dark: "深色",
    light: "浅色",
  },
  userMenu: {
    title: "账号",
    close: "关闭账号菜单",
    status: "状态",
    theme: "主题",
    available: "在线",
    busy: "忙碌",
    away: "离开",
    light: "浅色",
    dark: "深色",
    system: "系统",
    signOut: "退出登录",
    signingOut: "正在退出",
    menuAria: "账号菜单，{name}",
    editName: "修改用户名",
    copyId: "复制 ID",
    copiedId: "已复制",
    switchIdentity: "切换身份",
    personalAccount: "个人账号",
    createTeam: "创建团队",
    createTeamHint: "开启新的团队协作空间",
    personalTag: "个人",
    personalSpace: "个人空间",
    switchTenant: "切换租户",
    teamTag: "团队",
    teamSection: "团队",
    tenantSection: "租户",
    currentTenant: "当前租户",
    personalUuid: "个人UUID",
    teamUuid: "团队UUID",
  },
  login: {
    close: "关闭登录",
    asideLead: "一站完成 AI 短剧、漫剧与短视频——从灵感到成片。",
    bannersAria: "产品介绍",
    banners: [
      { id: "film", title: "短剧", lead: "上传剧本，一键生成分集成片与镜头节奏。", tag: "短剧创作 · 剧本" },
      { id: "canvas", title: "画布串联创意，资产灵活调用", lead: "用画布组织流程，调用角色与场景资产", tag: "画布创作 · 资产库" },
      { id: "short", title: "短视频", lead: "一句话生成竖屏成片，自动配字幕与节奏。", tag: "短视频创作 · 成片" },
      { id: "script", title: "剧本", lead: "灵感、小说与成片，都能写成可拍剧本。", tag: "剧本创作 · 灵感" },
      { id: "asset", title: "资产", lead: "角色、场景与道具统一入库，创作随时调用。", tag: "资产库 · 角色场景" },
    ],
    title: "登录/注册",
    lead: "内测中，注册需填写内测码",
    email: "邮箱",
    placeholder: "you@studio.com",
    invalidEmail: "请输入有效邮箱地址。",
    code: "内测码",
    codePlaceholder: "输入内测码",
    codeHintBefore: "没有内测码？",
    codeHintLink: "发送邮件",
    codeHintAfter: "申请邀请码。",
    invalidCode: "请输入有效的内测码（6 到 16 位字母或数字）。",
    continueEmail: "邮箱继续",
    or: "或",
    google: "使用 Google 继续",
    apple: "使用 Apple 继续",
    footBefore: "继续即表示同意",
    terms: "服务条款",
    footAnd: "与",
    privacy: "隐私政策",
    footAfter: "。",
    tabWechat: "微信登录",
    tabPhone: "手机号登录",
    phone: "手机号",
    phonePlaceholder: "请输入手机号",
    invalidPhone: "请输入正确的手机号。",
    smsCode: "验证码",
    smsPlaceholder: "请输入验证码",
    sendCode: "发送验证码",
    resendIn: "{s} 秒后重发",
    invalidSms: "请输入 6 位验证码。",
    referral: "推荐码",
    referralPlaceholder: "请输入推荐码（选填）",
    autoRegister: "新用户登录后将自动注册",
    loginBtn: "登录",
    wechatHint: "点击二维码即可登录",
    agreeBefore: "继续即代表您已阅读并同意",
    userAgreement: "《用户协议》",
    privacyPolicy: "《隐私政策》",
    aiRules: "《AI功能使用规范》",
  },
  home: HOME_ZH,
};

const en: MessageTree = {
  brand: "Vistap",
  navAria: "Primary navigation",
  group: { create: "Create", mine: "Workspace", learn: "Discover" },
  nav: {
    home: "Create",
    film: "Short Drama",
    marketing: "Marketing Studio",
    short: "Video",
    redraw: "Restyle",
    canvas: "Infinite Canvas",
    script: "Scriptwriting",
    asset: "Asset library",
    space: "Project assets",
    team: "Teams",
    academy: "Academy",
    contest: "Official contests",
    overseas: "Go global",
    orders: "Order board",
    scriptWrite: "Write a script",
  },
  navTag: {
    academy: "Mentor-led",
    contest: "Live",
    overseas: "Short drama / OPC",
  },
  top: {
    more: "More",
    claimPoints: "Free credits",
    handbook: "Guide",
    helpCenter: "Help center",
    pointsAria: "{points} credits, open membership",
    vip: "Upgrade",
    vipTag: "Bonus credits",
    login: "Sign in",
    contact: "Contact",
    contactTitle: "Contact us",
    contactHint: "Scan to add us on WeCom",
    contactSub: "Get help",
    contactClose: "Close",
    contactBadge: "Newcomer only",
    contactLead: "Your",
    contactLeadAccent: "welcome pack",
    contactLeadSuffix: "is ready",
    contactTagline: "No fluff — hands-on resources you can use right away.",
    contactQrHint: "Scan to add WeCom",
    contactQrSub: "Claim your welcome pack",
    contactClaim: "Sign in first",
    contactDone: "Got it",
    contactDismiss: "Maybe later",
    contactPerksLabel: "What's inside",
    contactPerks: [
      { title: "AI Creation Basics", desc: "From first click to a finished cut" },
      { title: "3-day AIGC camp", desc: "Day1 images · Day2 video · Day3 film" },
      { title: "Viral prompt pack", desc: "Ready-to-use formulas + PDF breakdowns" },
      { title: "1:1 community coaching", desc: "Save credits, avoid pitfalls, pick a path" },
    ],
    notify: "Notifications",
    closeVip: "Close membership",
  },
  account: {
    name: "User 0123",
    userId: "6f1c8e2a-4b7d-4e9a-9c3f-2d8a5b1e7f40",
    plan: "Monthly trial",
    planFree: "Free",
    joinVip: "Get membership",
    freeHint: "Upgrade for more credits and perks",
    pointsTitle: "Remaining credits",
    expiresKey: "Valid until",
    vip: "Upgrade",
    profile: "Profile",
    settings: "Account settings",
    orders: "Orders & invoices",
    watermark: "AI watermark",
    invite: "Invite rewards",
    feedback: "Feedback",
    support: "Contact support",
  },
  footer: {
    joinGroup: "Official community",
    business: "Business",
    about: "About us",
    social: "Social media",
    socialItems: {
      wechatOfficial: "WeChat official account",
      wechatGroup: "WeChat group",
      xiaohongshu: "Xiaohongshu",
      douyin: "Douyin",
    },
  },
  notify: {
    all: "All",
    unread: "Unread",
    filterAria: "Filter notifications",
    n1Title: "Membership 27% off ends soon",
    n1Desc: "Upgrade to quarterly today for the discount and bonus credits.",
    n1Time: "Just now",
    n2Title: "Creator support program is open",
    n2Desc: "Top creators can get traffic boosts and credit rewards.",
    n2Time: "1h ago",
    n3Title: "Short drama ready",
    n3Desc: "Night Walk is ready — open Space to review.",
    n3Time: "Yesterday",
  },
  theme: {
    toDark: "Switch to dark mode",
    toLight: "Switch to light mode",
    dark: "Dark",
    light: "Light",
  },
  userMenu: {
    title: "Account",
    close: "Close account menu",
    status: "Status",
    theme: "Theme",
    available: "Available",
    busy: "Busy",
    away: "Away",
    light: "Light",
    dark: "Dark",
    system: "System",
    signOut: "Sign out",
    signingOut: "Signing out",
    menuAria: "Account menu, {name}",
    editName: "Edit name",
    copyId: "Copy ID",
    copiedId: "Copied",
    switchIdentity: "Switch identity",
    personalAccount: "Personal account",
    createTeam: "Create team",
    createTeamHint: "Start a new collaboration space",
    personalTag: "Personal",
    personalSpace: "Personal space",
    switchTenant: "Switch tenant",
    teamTag: "Team",
    teamSection: "Teams",
    tenantSection: "Tenants",
    currentTenant: "Current tenant",
    personalUuid: "Personal UUID",
    teamUuid: "Team UUID",
  },
  login: {
    close: "Close login",
    asideLead: "Short dramas, comics, and clips — from idea to cut.",
    bannersAria: "Product highlights",
    banners: [
      { id: "film", title: "Short dramas", lead: "Upload a script — generate episodic cuts with shot pacing." },
      { id: "canvas", title: "Canvas", lead: "Link images, clips, and shot nodes on an infinite board." },
      { id: "short", title: "Shorts", lead: "One line to a vertical short with captions and beat." },
      { id: "script", title: "Scripts", lead: "Turn ideas, novels, or footage into shootable scripts." },
      { id: "asset", title: "Assets", lead: "Characters, scenes, and props — stored once, reused anywhere." },
    ],
    title: "Sign in / Register",
    lead: "Private beta · beta code required",
    email: "Email",
    placeholder: "you@studio.com",
    invalidEmail: "Enter a valid email address.",
    code: "Beta code",
    codePlaceholder: "Enter your beta code",
    codeHintBefore: "No code? ",
    codeHintLink: "Email us",
    codeHintAfter: " to request an invite.",
    invalidCode: "Enter a valid beta code (6 to 16 letters or digits).",
    continueEmail: "Continue with email",
    or: "or",
    google: "Continue with Google",
    apple: "Continue with Apple",
    footBefore: "By continuing you agree to the",
    terms: "Terms",
    footAnd: "and",
    privacy: "Privacy Policy",
    footAfter: ".",
    tabWechat: "WeChat",
    tabPhone: "Phone",
    phone: "Phone",
    phonePlaceholder: "Enter phone number",
    invalidPhone: "Enter a valid phone number.",
    smsCode: "Code",
    smsPlaceholder: "Enter code",
    sendCode: "Send code",
    resendIn: "Resend in {s}s",
    invalidSms: "Enter the 6-digit code.",
    referral: "Referral code",
    referralPlaceholder: "Referral code (optional)",
    autoRegister: "New users are registered automatically after sign-in",
    loginBtn: "Sign in",
    wechatHint: "Click the QR code to sign in",
    agreeBefore: "By continuing you agree to the",
    userAgreement: "User Agreement",
    privacyPolicy: "Privacy Policy",
    aiRules: "AI Usage Rules",
  },
  home: HOME_EN,
};

export const MESSAGES: Record<"zh-CN" | "en", MessageTree> = {
  "zh-CN": zhCN,
  en,
};

/** Resolve catalog: zh* → Chinese, everything else → English (overseas default). */
export function resolveCatalog(locale: AppLocale): MessageTree {
  if (locale === "zh-CN" || locale === "zh-TW") return MESSAGES["zh-CN"];
  return MESSAGES.en;
}
