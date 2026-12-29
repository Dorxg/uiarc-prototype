import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocation, useNavigate } from "react-router-dom";
import { BrandMark } from "@/components/BrandMark";
import { Icon } from "@/components/Icon";
import { useLocale } from "@/i18n/LocaleProvider";
import { MODEL_MARKS } from "@/layout/modelMarks";
import { CheckoutDialog } from "./CheckoutDialog";
import { Button } from "@/components/arc/button/button";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { GlassLayer, type GlassOptics } from "@/components/liquid-glass";
import styles from "./VipPage.module.css";

type PlanTab = "individual" | "team";
type BillingCycle = "month" | "quarter" | "year";

/**
 * The engine's rim light scales with the element's height: crisp on a 40px pill, a wide grey smear on a
 * 640px card. So the cards keep only the frost and tint, and CSS draws the lit hairline.
 */
const CARD_GLASS: GlassOptics = {
  bendMode: "radial",
  saturation: 1.4,
  dispersion: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
  dark: { tint: 0.62 },
};

const BILLING_CYCLES: BillingCycle[] = ["month", "quarter", "year"];

type RateRow = { icon: "bytedance" | "openai" | "nanobanana"; label: string; value: string };

type PlanTone = "popular" | "featured" | "elite";

/** The one number a buyer compares first: credits received, and how much of it is bonus. */
type CreditHero = { label: string; total: string; percent: number; split: string };

type PlanStat = { label: string; value: string; unit: string };

type PlanCard = {
  id: string;
  name: string;
  price: string;
  original?: string;
  unit?: string;
  billing?: string;
  credits: string;
  creditsMode: "fixed" | "input";
  cta: string;
  hero?: CreditHero;
  stats?: PlanStat[];
  rates?: RateRow[];
  features: string[];
  /** Secondary benefits, folded behind “全部权益”. */
  more?: string[];
  highlights?: string[];
  subtitle?: string;
  renew?: string;
  /** Credits received each month, bonus included. */
  monthlyCredits?: number;
  popular?: boolean;
  /** Top runway ribbon — same band as “最受欢迎”. */
  ribbon?: string;
  /** Card shell accent; reuses the popular rim pattern with local VIP tokens. */
  tone?: PlanTone;
  talk?: boolean;
};

const TABS: { value: PlanTab; labelKey: "individual" | "team" }[] = [
  { value: "individual", labelKey: "individual" },
  { value: "team", labelKey: "team" },
];

type PersonalSeed = {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  original?: number;
  unit: string;
  renew: string;
  base: number;
  bonus: number;
  total: number;
  percent: number;
  unitPrice: string;
  capacity: string;
  storage: string;
  tasks: number;
  projects: number;
  speed: string;
  popular?: boolean;
  /** Extra limited-time credit gift shown in the top ribbon. */
  promoBonus?: number;
  tone?: PlanTone;
};

function formatYuan(value: number) {
  return `¥${value.toLocaleString("en-US")}`;
}

function formatPoints(value: number) {
  return value.toLocaleString("en-US");
}

function personalPlan(seed: PersonalSeed): PlanCard {
  const original = seed.original && seed.original !== seed.price ? formatYuan(seed.original) : undefined;
  const tone: PlanTone | undefined = seed.tone ?? (seed.popular ? "popular" : undefined);
  const months = seed.unit === "/年" ? 12 : seed.unit === "/季" ? 3 : 1;
  const perMonth = months > 1 ? `折合 ${formatYuan(Math.round(seed.price / months))}/月` : seed.subtitle;
  const [images = "", seconds = ""] = seed.capacity.match(/[\d,]+/g) ?? [];
  return {
    id: seed.id,
    name: seed.name,
    price: formatYuan(seed.price),
    original,
    unit: seed.unit,
    billing: `${perMonth} · ${seed.renew}`,
    subtitle: seed.subtitle,
    renew: seed.renew,
    monthlyCredits: seed.total,
    credits: `每月积分 ${formatPoints(seed.base)} · 每月加赠 +${formatPoints(seed.bonus)}`,
    creditsMode: "fixed",
    cta: `订阅${seed.name}`,
    hero: {
      label: "每月到手",
      total: formatPoints(seed.total),
      percent: seed.percent,
      split: `基础 ${formatPoints(seed.base)} + 加赠 ${formatPoints(seed.bonus)}`,
    },
    stats: [
      { label: "图片最多约", value: images, unit: "张" },
      { label: "视频最多约", value: seconds, unit: "秒" },
      { label: "同时生成", value: String(seed.tasks), unit: "个任务" },
      { label: "云存储", value: seed.storage.split(" ")[0], unit: seed.storage.split(" ")[1] },
    ],
    popular: seed.popular,
    tone,
    ribbon: seed.promoBonus ? `限时加赠 ${formatPoints(seed.promoBonus)} 积分` : undefined,
    features: [seed.speed, `可创建 ${seed.projects} 个独立创作项目`, "去水印 · 个体户商用授权"],
    more: [
      "官方资产限时不限",
      "模型使用限时不限",
      `1积分 ≈ ¥${seed.unitPrice}`,
      "关注公众号每日登录赠送积分",
    ],
    highlights: [
      `${seed.storage} 云存储空间`,
      `支持 ${seed.tasks} 个任务同时生成`,
      `可创建 ${seed.projects} 个独立创作项目`,
      "去水印 · 个体户商用授权",
    ],
  };
}

const INDIVIDUAL: Record<BillingCycle, PlanCard[]> = {
  month: [
    {
      id: "month-trial",
      name: "月度体验版",
      subtitle: "轻量体验",
      price: 69,
      unit: "/月",
      renew: "每30天续费",
      base: 690,
      bonus: 34,
      total: 724,
      percent: 5,
      unitPrice: "0.0953",
      capacity: "最多生成约 724 张图片 · 144秒视频",
      storage: "60 GB",
      tasks: 8,
      projects: 10,
      speed: "基础级加速生成通道",
    },
    {
      id: "month-standard",
      name: "月度标准版",
      subtitle: "独立创作",
      price: 249,
      unit: "/月",
      renew: "每30天续费",
      base: 2490,
      bonus: 249,
      total: 2739,
      percent: 10,
      unitPrice: "0.0909",
      capacity: "最多生成约 2,739 张图片 · 558秒视频",
      storage: "100 GB",
      tasks: 12,
      projects: 20,
      speed: "标准级加速生成通道",
    },
    {
      id: "month-advanced",
      name: "月度进阶版",
      subtitle: "稳定更新",
      price: 599,
      unit: "/月",
      renew: "每30天续费",
      base: 5990,
      bonus: 810,
      total: 6800,
      percent: 14,
      unitPrice: "0.0881",
      capacity: "最多生成约 6,800 张图片 · 1,360秒视频",
      storage: "300 GB",
      tasks: 20,
      projects: 30,
      speed: "高级加速生成通道",
      popular: true,
    },
    {
      id: "month-premium",
      name: "月度高级版",
      subtitle: "高频交付",
      price: 999,
      original: 1199,
      unit: "/月",
      renew: "每30天续费",
      base: 9990,
      bonus: 1710,
      total: 11700,
      percent: 17,
      unitPrice: "0.0854",
      capacity: "最多生成约 11,700 张图片 · 2,340秒视频",
      storage: "600 GB",
      tasks: 30,
      projects: 50,
      speed: "旗舰级加速生成通道",
      promoBonus: 500,
      tone: "featured" as const,
    },
    {
      id: "month-pro",
      name: "月度专业版",
      subtitle: "专业生产",
      price: 2980,
      original: 3580,
      unit: "/月",
      renew: "每30天续费",
      base: 29800,
      bonus: 6200,
      total: 36000,
      percent: 21,
      unitPrice: "0.0828",
      capacity: "最多生成约 36,000 张图片 · 7,200秒视频",
      storage: "900 GB",
      tasks: 60,
      projects: 80,
      speed: "旗舰级加速生成通道",
      promoBonus: 1200,
      tone: "elite" as const,
    },
  ].map(personalPlan),
  quarter: [
    {
      id: "quarter-standard",
      name: "季度标准版",
      subtitle: "独立创作",
      price: 699,
      original: 747,
      unit: "/季",
      renew: "每90天续费",
      base: 2490,
      bonus: 373,
      total: 2863,
      percent: 15,
      unitPrice: "0.0814",
      capacity: "最多生成约 2,863 张图片 · 567秒视频",
      storage: "100 GB",
      tasks: 12,
      projects: 20,
      speed: "标准级加速生成通道",
    },
    {
      id: "quarter-advanced",
      name: "季度进阶版",
      subtitle: "稳定更新",
      price: 1699,
      original: 1797,
      unit: "/季",
      renew: "每90天续费",
      base: 5990,
      bonus: 898,
      total: 6888,
      percent: 15,
      unitPrice: "0.0822",
      capacity: "最多生成约 6,888 张图片 · 1,377秒视频",
      storage: "300 GB",
      tasks: 20,
      projects: 30,
      speed: "高级加速生成通道",
      popular: true,
    },
    {
      id: "quarter-premium",
      name: "季度高级版",
      subtitle: "高频交付",
      price: 2800,
      original: 2997,
      unit: "/季",
      renew: "每90天续费",
      base: 9990,
      bonus: 1498,
      total: 11488,
      percent: 15,
      unitPrice: "0.0812",
      capacity: "最多生成约 11,488 张图片 · 2,297秒视频",
      storage: "600 GB",
      tasks: 30,
      projects: 50,
      speed: "旗舰级加速生成通道",
      promoBonus: 900,
      tone: "featured" as const,
    },
    {
      id: "quarter-pro",
      name: "季度专业版",
      subtitle: "专业生产",
      price: 7800,
      original: 8940,
      unit: "/季",
      renew: "每90天续费",
      base: 22990,
      bonus: 3448,
      total: 26438,
      percent: 15,
      unitPrice: "0.0817",
      capacity: "最多生成约 26,438 张图片 · 5,287秒视频",
      storage: "900 GB",
      tasks: 60,
      projects: 80,
      speed: "极速级加速生成通道",
      promoBonus: 1800,
      tone: "elite" as const,
    },
  ].map(personalPlan),
  year: [
    {
      id: "year-standard",
      name: "年度标准版",
      subtitle: "独立创作",
      price: 2988,
      unit: "/年",
      renew: "每365天续费",
      base: 2490,
      bonus: 934,
      total: 3424,
      percent: 38,
      unitPrice: "0.0727",
      capacity: "最多生成约 3,424 张图片 · 684秒视频",
      storage: "100 GB",
      tasks: 12,
      projects: 20,
      speed: "标准级加速生成通道",
    },
    {
      id: "year-advanced",
      name: "年度进阶版",
      subtitle: "稳定更新",
      price: 7188,
      unit: "/年",
      renew: "每365天续费",
      base: 5990,
      bonus: 2246,
      total: 8236,
      percent: 37,
      unitPrice: "0.0727",
      capacity: "最多生成约 8,236 张图片 · 1,647秒视频",
      storage: "300 GB",
      tasks: 20,
      projects: 30,
      speed: "高级加速生成通道",
      popular: true,
    },
    {
      id: "year-premium",
      name: "年度高级版",
      subtitle: "高频交付",
      price: 11988,
      original: 14388,
      unit: "/年",
      renew: "每365天续费",
      base: 9990,
      bonus: 3529,
      total: 13519,
      percent: 35,
      unitPrice: "0.0739",
      capacity: "最多生成约 13,519 张图片 · 2,703秒视频",
      storage: "600 GB",
      tasks: 30,
      projects: 50,
      speed: "旗舰级加速生成通道",
      promoBonus: 1798,
      tone: "featured" as const,
    },
    {
      id: "year-pro",
      name: "年度专业版",
      subtitle: "专业生产",
      price: 27588,
      original: 35760,
      unit: "/年",
      renew: "每365天续费",
      base: 22990,
      bonus: 8123,
      total: 31113,
      percent: 35,
      unitPrice: "0.0739",
      capacity: "最多生成约 31,113 张图片 · 6,222秒视频",
      storage: "900 GB",
      tasks: 60,
      projects: 80,
      speed: "极速级加速生成通道",
      promoBonus: 4598,
      tone: "elite" as const,
    },
  ].map(personalPlan),
};

const TEAM: PlanCard[] = [
  {
    id: "team-standard",
    name: "年度标准版",
    price: "¥19,980",
    unit: "/年",
    billing: "购买后 365 天 · 团队量产主力，高性价比推荐",
    credits: "一次性到手 252,911 积分（含加赠 +53,111）",
    creditsMode: "fixed",
    cta: "联系管理员",
    hero: { label: "一次性到手", total: "252,911", percent: 27, split: "基础 199,800 + 加赠 53,111" },
    features: [
      "官方资产限时无限",
      "模型使用限时无限",
      "关注公众号每日登录赠送积分",
      "3 TB 云存储空间",
      "团队共享资产库 · 支持跨项目复用",
    ],
  },
  {
    id: "team-pro",
    name: "年度专业版",
    price: "¥59,980",
    unit: "/年",
    billing: "购买后 365 天 · 专业工作室年度量产标配",
    credits: "一次性到手 789,211 积分（含加赠 +189,411）",
    creditsMode: "fixed",
    cta: "联系管理员",
    hero: { label: "一次性到手", total: "789,211", percent: 32, split: "基础 599,800 + 加赠 189,411" },
    popular: true,
    features: [
      "官方资产限时无限",
      "模型使用限时无限",
      "关注公众号每日登录赠送积分",
      "10 TB 云存储空间",
      "团队共享资产库 · 支持跨项目复用",
    ],
  },
  {
    id: "team-flagship",
    name: "年度旗舰版",
    price: "¥99,980",
    unit: "/年",
    billing: "购买后 365 天 · 机构级战略合作，旗舰产能",
    credits: "一次性到手 1,369,589 积分（含加赠 +369,789）",
    creditsMode: "fixed",
    cta: "联系管理员",
    hero: { label: "一次性到手", total: "1,369,589", percent: 37, split: "基础 999,800 + 加赠 369,789" },
    features: [
      "官方资产限时无限",
      "模型使用限时无限",
      "关注公众号每日登录赠送积分",
      "50 TB 云存储空间",
      "团队共享资产库 · 支持跨项目复用",
    ],
  },
  {
    id: "team-ent",
    name: "商务服务联系",
    price: "团队 / 企业 / 机构适配",
    talk: true,
    billing: "为您提供 1 对 1 专属服务",
    credits: "按需定制积分与席位方案",
    creditsMode: "input",
    cta: "联系商务",
    features: [
      "专属 AI 短剧工具支持",
      "品牌定制化能力",
      "1 对 1 顾问对接",
      "优先技术响应支持",
      "商用通用授权",
      "不限团队成员席位",
    ],
  },
];

function plansFor(tab: PlanTab, cycle: BillingCycle): PlanCard[] {
  if (tab === "team") {
    return TEAM;
  }
  return INDIVIDUAL[cycle];
}

const PAGE_COPY = {
  zh: {
    pageTitle: "会员方案",
    bannerAria: "推出跳跃视界会员",
    bannerEyebrow: "推出跳跃视界会员",
    bannerLine1: "AI 视频低至 ¥0.28/秒",
    bannerLine2: "图像生成低至 ¥0.03/张",
    bannerSub1: "模型按官方 API 价计费",
    bannerSub2: "年付最高省 50%",
    chooseTitle: "选择你的方案",
    topup: "购买积分",
    invoice: "订单发票",
    tabIndividual: "个人",
    tabTeam: "团队与企业",
    cycleMonth: "月",
    cycleQuarter: "季",
    cycleYear: "年",
    cycleAria: "计费周期",
    billedMonth: "按月计费",
    billedQuarter: "按季计费",
    billedYear: "按年计费（12 个月）",
    popular: "最受欢迎",
    faqBadge: "常见问题",
    faqTitle: "常见问题",
    unitMo: "/月",
    unitSeatMo: "/席位/月",
    billed12: "按 12 个月计费",
    billed12Seats: "按 12 个月计费 · 10 席位",
    upgrade: "立即升级",
    contactSales: "联系销售",
    letsTalk: "详谈定制",
    tailored: "按你的团队定制",
    customCredits: "自定义每月积分",
    higherTier: "更高档位（预览）",
    models: "可用模型",
    credits: "积分",
    bonus: (n: number) => `加赠 ${n}%`,
    showAll: "全部权益",
    showLess: "收起权益",
  },
  en: {
    pageTitle: "Membership",
    bannerAria: "Introducing Vistap Membership",
    bannerEyebrow: "Introducing Vistap Membership",
    bannerLine1: "Films from $0.039/s",
    bannerLine2: "Shorts from $0.004/image",
    bannerSub1: "Every model at its maker's API price",
    bannerSub2: "Up to 50% off with yearly plans",
    chooseTitle: "Choose your plan",
    topup: "Buy credits",
    invoice: "Orders & invoices",
    tabIndividual: "Individual",
    tabTeam: "Team & Enterprise",
    cycleMonth: "Mo",
    cycleQuarter: "Qtr",
    cycleYear: "Yr",
    cycleAria: "Billing cycle",
    billedMonth: "Billed monthly",
    billedQuarter: "Billed quarterly",
    billedYear: "Billed for 12 months",
    popular: "Most popular",
    faqBadge: "FAQ",
    faqTitle: "Common questions",
    unitMo: "/mo",
    unitSeatMo: "/seat/mo",
    billed12: "Billed for 12 months",
    billed12Seats: "Billed for 12 months · 10 seats",
    upgrade: "Upgrade",
    contactSales: "Contact sales",
    letsTalk: "Let's talk",
    tailored: "Tailored to how you work",
    customCredits: "Custom credits/month",
    higherTier: "Higher tier (preview)",
    models: "Models included",
    credits: "credits",
    bonus: (n: number) => `+${n}% bonus`,
    showAll: "All benefits",
    showLess: "Show less",
  },
} as const;

const FAQ_ITEMS = {
  zh: [
    {
      question: "一定要开通会员才能用积分吗？",
      answer:
        "不必。你可以先充值积分按量创作；开通会员后每月赠送积分，并享有更高并发与年付折扣。短剧、短视频、转绘与剧本共用同一积分池。",
    },
    {
      question: "会员覆盖哪些创作能力？",
      answer:
        "会员覆盖跳跃视界创作链路：影视短剧、短视频、转绘、画布与剧本。各档位积分额度不同，但均可访问全部创作模型与官方资产能力（下载权限随档位开放）。",
    },
    {
      question: "不办会员也能一直加购积分吗？",
      answer:
        "可以。加购积分可与会员叠加，且通常不过期。计划内积分按计费周期刷新；加购积分在计划积分用完后继续扣减。",
    },
    {
      question: "升级后多久生效？",
      answer:
        "升级即时生效：新档位权益与当月积分立即到账，账单周期按升级日重置。降级请联系支持，在当前周期结束后切换。",
    },
    {
      question: "账单与数据如何处理？",
      answer:
        "支付与开票走正式账单通道；创作内容归属你的账号与团队空间。团队版支持席位、项目额度与权限隔离，企业版可补充合规与专属对接。",
    },
    {
      question: "大概多少钱？",
      answer:
        "个人连续包年从年度标准版 ¥2,988 起，积分按月下发；也可只充值积分。团队按年付套餐，企业可定制。页面价格为示意，以结算账单为准。",
    },
  ],
  en: [
    {
      question: "Do I have to subscribe to use credits?",
      answer:
        "No. You can top up and create pay-as-you-go. Membership adds monthly credits, higher concurrency, and yearly discounts. Films, shorts, redraw, and scripts share one credit pool.",
    },
    {
      question: "Which creation tools does membership cover?",
      answer:
        "Membership covers the Vistap creation stack: films, shorts, redraw, canvas, and scripts. Credit amounts differ by tier, but every plan can use all creation models and official assets (download rights vary by tier).",
    },
    {
      question: "Can I keep topping up without a plan?",
      answer:
        "Yes. Top-ups can stack with membership and usually do not expire. Plan credits refresh each billing cycle; top-ups continue after plan credits run out.",
    },
    {
      question: "How fast do upgrades take effect?",
      answer:
        "Upgrades apply immediately: new benefits and monthly credits land right away, and the billing cycle resets to the upgrade date. Downgrades switch after the current cycle—contact support.",
    },
    {
      question: "How do you handle billing and data?",
      answer:
        "Payments and invoices go through the formal billing channel. Your work stays in your account and team spaces. Team plans add seats, project quotas, and permission isolation; enterprise can add compliance and dedicated support.",
    },
    {
      question: "What does it cost?",
      answer:
        "Personal yearly plans start at 年度标准版 for ¥2,988, with credits issued monthly. You can also buy credits only. Team plans are yearly; enterprise is custom. Prices on this page are illustrative—final invoices win.",
    },
  ],
} as const;

/* Model marks from lobehub.com/icons (mono, currentColor). Seedance is ByteDance's model. */
function RateIcon({ kind }: { kind: RateRow["icon"] }) {
  return <BrandMark name={kind} size={14} className={styles.rateIcon} />;
}

function CheckIcon() {
  return <Icon name="indicators-check" size={14} className={styles.checkIcon} aria-hidden="true" />;
}

const BANNER_MODEL_IDS = ["happywan", "magi-2", "seedance", "kling", "vidu"] as const;

function BrandMarks() {
  const models = BANNER_MODEL_IDS.map((id) => MODEL_MARKS.find((item) => item.id === id)).filter(
    (item): item is (typeof MODEL_MARKS)[number] => Boolean(item),
  );
  return (
    <div className={styles.marks} aria-hidden="true">
      {models.map((model) => (
        <span key={model.id} className={styles.mark} title={model.name}>
          <img className={styles.markLogo} src={model.src} alt="" loading="lazy" />
        </span>
      ))}
    </div>
  );
}

export function VipPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as { sheetUp?: boolean; tab?: PlanTab } | null;
  const { locale, t } = useLocale();
  const zh = locale.startsWith("zh");
  const copy = zh ? PAGE_COPY.zh : PAGE_COPY.en;
  const faqItems = zh ? FAQ_ITEMS.zh : FAQ_ITEMS.en;
  const [tab, setTab] = useState<PlanTab>(() => routeState?.tab ?? "individual");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("year");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  /* One switch for every card, so expanded plans stay comparable row by row. */
  const [showMore, setShowMore] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<PlanCard | null>(null);
  const [bannerSlide, setBannerSlide] = useState<0 | 1>(0);
  const [bannerPaused, setBannerPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (bannerPaused || reducedMotion) return;
    const id = window.setInterval(() => {
      setBannerSlide((prev) => (prev === 0 ? 1 : 0));
    }, 5000);
    return () => window.clearInterval(id);
  }, [bannerSlide, bannerPaused, reducedMotion]);

  /* The plan header needs a backing only while plans scroll under it; at rest the page backdrop shows through. */
  const bannerRef = useRef<HTMLElement>(null);
  const [headStuck, setHeadStuck] = useState(false);
  useEffect(() => {
    const banner = bannerRef.current;
    if (!banner) return;
    const io = new IntersectionObserver(([entry]) =>
      setHeadStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    io.observe(banner);
    return () => io.disconnect();
  }, []);

  const plans = useMemo(() => plansFor(tab, billingCycle), [tab, billingCycle]);

  const cycleLabel = (cycle: BillingCycle) =>
    cycle === "month" ? copy.cycleMonth : cycle === "quarter" ? copy.cycleQuarter : copy.cycleYear;

  const billingNote = (plan: PlanCard) => {
    if (plan.talk) return plan.billing;
    if (tab === "individual" && plan.billing) return plan.billing;
    if (tab === "team") {
      if (billingCycle === "month") return zh ? "按月计费 · 10 席位" : "Billed monthly · 10 seats";
      if (billingCycle === "quarter") return zh ? "按季计费 · 10 席位" : "Billed quarterly · 10 seats";
      return copy.billed12Seats;
    }
    if (billingCycle === "month") return copy.billedMonth;
    if (billingCycle === "quarter") return copy.billedQuarter;
    return copy.billedYear;
  };

  const openOrders = () => {
    window.dispatchEvent(new CustomEvent("vistap:account-overlay", { detail: "orders" }));
  };

  const subscribe = (plan: PlanCard) => {
    if (localStorage.getItem("uiarc-signed-in") !== "1") {
      window.dispatchEvent(new Event("vistap:login"));
      return;
    }
    setCheckoutPlan(plan);
  };

  return (
    <div className={styles.page} data-vip-slide={bannerSlide} data-vip-stuck={headStuck || undefined} data-sheet-up={routeState?.sheetUp ? "" : undefined}>
    <div className={styles.root}>
      <div className={styles.inner}>
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>{copy.pageTitle}</h1>
          <button
            type="button"
            className={styles.pageClose}
            aria-label={t.top.closeVip}
            onClick={() => navigate(-1)}
          >
            <Icon name="indicators-circle-x" size={16} aria-hidden="true" />
          </button>
        </header>

        <section
          ref={bannerRef}
          className={styles.banner}
          data-slide={bannerSlide}
          aria-label={copy.bannerAria}
          onPointerEnter={() => setBannerPaused(true)}
          onPointerLeave={() => setBannerPaused(false)}
        >
          {bannerSlide === 0 ? (
            <>
              <div className={styles.bannerCopy}>
                <p className={styles.bannerEyebrow}>{copy.bannerEyebrow}</p>
                <p className={styles.bannerHeadline}>
                  <span>{copy.bannerLine1}</span>
                  <span className={styles.bannerDot}>·</span>
                  <span>{copy.bannerLine2}</span>
                </p>
                <p className={styles.bannerSub}>
                  {copy.bannerSub1}
                  <span className={styles.bannerSep}>·</span>
                  {copy.bannerSub2}
                </p>
              </div>
              <BrandMarks />
            </>
          ) : (
            <img
              className={styles.bannerImage}
              src={`${import.meta.env.BASE_URL}assets/promo/seedance-vip-banner.webp`}
              alt="Seedance 2.6 Flash 降价 10%！短剧批量出片，成本再压一档！"
              draggable={false}
            />
          )}
          <div className={styles.bannerDots} role="tablist" aria-label="会员横幅切换">
            {([0, 1] as const).map((idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={bannerSlide === idx}
                aria-label={`切换到第 ${idx + 1} 张横幅`}
                className={styles.bannerDotBtn}
                data-active={bannerSlide === idx || undefined}
                onClick={() => setBannerSlide(idx)}
              />
            ))}
          </div>
        </section>

        <div className={styles.planHead} data-stuck={headStuck || undefined}>
        <h2 className={styles.chooseTitle}>{copy.chooseTitle}</h2>

        <div className={styles.controls}>
          <SegmentedControl
            className={styles.planSwitch}
            label={copy.chooseTitle}
            value={tab}
            onValueChange={(value) => setTab(value as PlanTab)}
            options={TABS.map((item) => ({
              value: item.value,
              label: item.labelKey === "individual" ? copy.tabIndividual : copy.tabTeam,
            }))}
          />

          <SegmentedControl
            label={copy.cycleAria}
            value={billingCycle}
            onValueChange={(value) => setBillingCycle(value as BillingCycle)}
            options={BILLING_CYCLES.map((cycle) => ({ value: cycle, label: cycleLabel(cycle) }))}
          />

          <div className={styles.topupRow}>
            <Button type="button" variant="secondary">
              <Icon name="money-wallet" size={15} className={styles.walletIcon} aria-hidden="true" />
              {copy.topup}
            </Button>
            <Button type="button" variant="secondary" onClick={openOrders}>
              <Icon name="documents-file-pen-line" size={15} aria-hidden="true" />
              {copy.invoice}
            </Button>
          </div>
        </div>

        </div>

        <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          className={styles.grid}
          data-count={plans.length}
          initial={reducedMotion ? false : { opacity: 0, y: 14, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -10, filter: "blur(4px)" }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
          }
        >
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              className={styles.planCol}
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.28, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }
              }
            >
            {!(plan.ribbon || plan.popular) ? (
              <div className={styles.popularSpacer} aria-hidden="true" />
            ) : null}
            <article
              className={`${styles.card}${plan.tone || plan.popular ? ` ${styles.cardAccent}` : ""}`}
              data-tone={plan.tone ?? (plan.popular ? "popular" : undefined)}
              data-glass-host=""
            >
              <GlassLayer material="clear" tint={0.7} blur={6} swell={false} pull={false} optics={CARD_GLASS} />
              {plan.ribbon || plan.popular ? (
                <div className={styles.popularRibbon}>{plan.ribbon ?? copy.popular}</div>
              ) : null}

              <div className={styles.cardBody}>
                <header className={styles.cardHead}>
                  <h3 className={styles.planName}>{plan.name}</h3>
                  <div className={styles.priceRow}>
                    <span className={styles.price}>{plan.price}</span>
                    {plan.original ? <span className={styles.original}>{plan.original}</span> : null}
                    {plan.unit ? <span className={styles.unit}>{plan.unit}</span> : null}
                  </div>
                  {plan.billing ? <p className={styles.billing}>{billingNote(plan)}</p> : null}
                </header>

                <div className={styles.creditsSlot}>
                  {plan.hero ? (
                    <div className={styles.hero}>
                      <div className={styles.heroTop}>
                        <span>{plan.hero.label}</span>
                        <span className={styles.heroBonus}>{copy.bonus(plan.hero.percent)}</span>
                      </div>
                      <p className={styles.heroTotal}>
                        {plan.hero.total}
                        <small>{copy.credits}</small>
                      </p>
                      <p className={styles.heroSplit}>{plan.hero.split}</p>
                    </div>
                  ) : null}
                  {plan.creditsMode === "input" ? (
                    <label className={styles.creditsInput}>
                      <span className={styles.srOnly}>{plan.credits}</span>
                      <input type="text" defaultValue="" placeholder={plan.credits} />
                    </label>
                  ) : null}
                </div>

                <Button
                  type="button"
                  variant="primary"
                  className={styles.cta}
                  aria-haspopup={tab === "individual" ? "dialog" : undefined}
                  onClick={tab === "individual" ? () => subscribe(plan) : undefined}
                >
                  {plan.cta}
                </Button>

                {plan.stats ? (
                  <dl className={styles.stats}>
                    {plan.stats.map((stat) => (
                      <div key={stat.label}>
                        <dt>{stat.label}</dt>
                        <dd>
                          {stat.value}
                          <small>{stat.unit}</small>
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}

                {plan.rates?.length ? (
                  <ul className={styles.rates}>
                    {plan.rates.map((row) => (
                      <li key={row.label}>
                        <span className={styles.rateLeft}>
                          <RateIcon kind={row.icon} />
                          {row.label}
                        </span>
                        <span className={styles.rateValue}>{row.value}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <ul className={styles.features}>
                  {[...plan.features, ...(showMore ? (plan.more ?? []) : [])].map((feature) => (
                    <li key={feature}>
                      <CheckIcon />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {plan.talk ? null : (
                  <div className={styles.models}>
                    <h4 className={styles.modelsTitle}>
                      {copy.models} <span>{MODEL_MARKS.length}</span>
                    </h4>
                    <ul className={styles.modelList} data-compact={!showMore || undefined}>
                      {MODEL_MARKS.map((model) => (
                        <li key={model.id} title={model.name}>
                          <img src={model.src} alt="" width={16} height={16} loading="lazy" />
                          <span className={showMore ? undefined : styles.srOnly}>{model.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {plan.more ? (
                  <button
                    type="button"
                    className={styles.moreToggle}
                    aria-expanded={showMore}
                    onClick={() => setShowMore((value) => !value)}
                  >
                    {showMore ? copy.showLess : copy.showAll}
                    <Icon name="arrows-chevron-down" size={14} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </article>
            </motion.div>
          ))}
        </motion.div>
        </AnimatePresence>
      </div>
    </div>

    <motion.section
      className={styles.faq}
      aria-labelledby="vip-faq-title"
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { duration: 0.48, ease: [0.22, 1, 0.36, 1] }
      }
    >
      <div className={styles.faqInner}>
        <header className={styles.faqIntro}>
          <p className={styles.faqBadge}>
            <span className={styles.faqBadgeDot} aria-hidden="true" />
            {copy.faqBadge}
          </p>
          <h2 id="vip-faq-title" className={styles.faqTitle}>
            {copy.faqTitle}
          </h2>
        </header>

        <div className={styles.faqList}>
          {faqItems.map((item, index) => {
            const open = openFaq === index;
            const panelId = `vip-faq-panel-${index}`;
            const buttonId = `vip-faq-button-${index}`;
            return (
              <motion.div
                key={item.question}
                className={styles.faqItem}
                data-open={open || undefined}
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: 0.36, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }
                }
              >
                <button
                  id={buttonId}
                  type="button"
                  className={styles.faqQuestion}
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenFaq(open ? null : index)}
                >
                  <span>{item.question}</span>
                  <Icon name="arrows-chevron-down" size={16} className={styles.faqChevron} aria-hidden="true" />
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={styles.faqAnswer}
                  hidden={!open}
                >
                  <p>{item.answer}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
    <CheckoutDialog plan={checkoutPlan} onClose={() => setCheckoutPlan(null)} />
    </div>
  );
}
