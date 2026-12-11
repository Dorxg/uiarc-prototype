import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BrandMark } from "@/components/BrandMark";
import { Icon } from "@/components/Icon";
import { useLocale } from "@/i18n/LocaleProvider";
import styles from "./VipPage.module.css";

type PlanTab = "individual" | "team";
type BillingCycle = "month" | "quarter" | "year";

const BILLING_CYCLES: BillingCycle[] = ["month", "quarter", "year"];

type RateRow = { icon: "bytedance" | "openai" | "nanobanana"; label: string; value: string };

type PlanCard = {
  id: string;
  name: string;
  price: string;
  original?: string;
  unit?: string;
  billing?: string;
  credits: string;
  creditsMode: "fixed" | "select" | "input";
  cta: string;
  save?: string;
  rates?: RateRow[];
  features: string[];
  popular?: boolean;
  talk?: boolean;
};

const TABS: { value: PlanTab; labelKey: "individual" | "team" }[] = [
  { value: "individual", labelKey: "individual" },
  { value: "team", labelKey: "team" },
];

const SHARED_FEATURES_BASE = [
  "Access to all models",
  "1000+ skills library",
  "Brand guidebooks",
  "Commercial use",
  "Top up credits anytime",
];

const INDIVIDUAL: PlanCard[] = [
  {
    id: "basic",
    name: "Basic",
    price: "$9",
    original: "$12",
    unit: "/mo",
    billing: "Billed for 12 months",
    credits: "1,200 credits/month",
    creditsMode: "fixed",
    cta: "Upgrade",
    save: "Save $36/year",
    rates: [
      { icon: "bytedance", label: "Seedance 2.5", value: "$0.078/s" },
      { icon: "bytedance", label: "Seedance 2.0", value: "$0.054/s" },
      { icon: "nanobanana", label: "Nano Banana 2", value: "$0.037/img" },
      { icon: "openai", label: "GPT Image 2.5", value: "$0.007/img" },
    ],
    features: [...SHARED_FEATURES_BASE, "Up to 10 concurrent generations"],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$17",
    original: "$29",
    unit: "/mo",
    billing: "Billed for 12 months",
    credits: "3,500 credits/month",
    creditsMode: "select",
    cta: "Upgrade",
    save: "Save $144/year",
    rates: [
      { icon: "bytedance", label: "Seedance 2.5", value: "$0.051/s" },
      { icon: "bytedance", label: "Seedance 2.0", value: "$0.035/s" },
      { icon: "nanobanana", label: "Nano Banana 2", value: "$0.024/img" },
      { icon: "openai", label: "GPT Image 2.5", value: "$0.005/img" },
    ],
    features: [...SHARED_FEATURES_BASE, "Up to 15 concurrent generations"],
  },
  {
    id: "creator",
    name: "Creator",
    price: "$63",
    original: "$125",
    unit: "/mo",
    billing: "Billed for 12 months",
    credits: "17,000 credits/month",
    creditsMode: "select",
    cta: "Upgrade",
    save: "Save $744/year",
    popular: true,
    rates: [
      { icon: "bytedance", label: "Seedance 2.5", value: "$0.039/s" },
      { icon: "bytedance", label: "Seedance 2.0", value: "$0.027/s" },
      { icon: "nanobanana", label: "Nano Banana 2", value: "$0.019/img" },
      { icon: "openai", label: "GPT Image 2.5", value: "$0.004/img" },
    ],
    features: [
      ...SHARED_FEATURES_BASE,
      "Early access to advanced features",
      "Up to 20 concurrent generations",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Let's talk",
    talk: true,
    billing: "Tailored to how you work",
    credits: "Custom credits/month",
    creditsMode: "input",
    cta: "Contact sales",
    features: [
      "Access to all models",
      "1000+ skills library",
      "Brand guidebooks",
      "Commercial use",
      "Early access to advanced features",
      "Custom credits & pricing",
      "Security & compliance",
      "Custom features & integrations",
      "Priority support",
    ],
  },
];

const TEAM: PlanCard[] = [
  {
    id: "team-basic",
    name: "Basic",
    price: "$11",
    original: "$12",
    unit: "/seat/mo",
    billing: "Billed for 12 months · 10 seats",
    credits: "1,200 credits/seat/month",
    creditsMode: "fixed",
    cta: "Upgrade",
    save: "Save 10%/year",
    rates: INDIVIDUAL[0].rates,
    features: [...SHARED_FEATURES_BASE, "Shared team workspace", "Up to 20 concurrent generations"],
  },
  {
    id: "team-pro",
    name: "Pro",
    price: "$19",
    original: "$29",
    unit: "/seat/mo",
    billing: "Billed for 12 months · 10 seats",
    credits: "3,500 credits/seat/month",
    creditsMode: "select",
    cta: "Upgrade",
    save: "Save $1,200/year",
    rates: INDIVIDUAL[1].rates,
    features: [...SHARED_FEATURES_BASE, "Shared team workspace", "Up to 40 concurrent generations"],
  },
  {
    id: "team-creator",
    name: "Creator",
    price: "$69",
    original: "$125",
    unit: "/seat/mo",
    billing: "Billed for 12 months · 10 seats",
    credits: "17,000 credits/seat/month",
    creditsMode: "select",
    cta: "Upgrade",
    save: "Save $6,720/year",
    popular: true,
    rates: INDIVIDUAL[2].rates,
    features: [
      ...SHARED_FEATURES_BASE,
      "Early access to advanced features",
      "Priority queue",
      "Up to 60 concurrent generations",
    ],
  },
  {
    id: "team-ent",
    name: "Enterprise",
    price: "Let's talk",
    talk: true,
    billing: "Tailored to how you work",
    credits: "Custom credits/month",
    creditsMode: "input",
    cta: "Contact sales",
    features: INDIVIDUAL[3].features,
  },
];

function plansFor(tab: PlanTab): PlanCard[] {
  const list = tab === "team" ? TEAM : INDIVIDUAL;
  /* 最受欢迎档位置顶展示。 */
  return [...list].sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)));
}

const PAGE_COPY = {
  zh: {
    bannerAria: "推出跳跃视界会员",
    bannerEyebrow: "推出跳跃视界会员",
    bannerLine1: "短剧成片低至 $0.039/秒",
    bannerLine2: "短视频低至 $0.004/张",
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
  },
  en: {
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
        "个人档从 Basic 起按月计费，年付最高省约 50%；也可只充值积分。团队按席位，企业可定制。页面价格为示意，以结算账单为准。",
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
        "Individual plans start at Basic with monthly billing and up to about 50% off yearly; you can also buy credits only. Teams are per seat; enterprise is custom. Prices on this page are illustrative—final invoices win.",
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

function BrandMarks() {
  return (
    <div className={styles.marks} aria-hidden="true">
      <span className={`${styles.mark} ${styles.markA}`}>
        <BrandMark name="anthropic" size={18} title="Anthropic" />
      </span>
      <span className={`${styles.mark} ${styles.markO}`}>
        <BrandMark name="openai" size={18} title="OpenAI" />
      </span>
      <span className={`${styles.mark} ${styles.markG}`}>
        <BrandMark name="google" size={18} title="Google" />
      </span>
      <span className={`${styles.mark} ${styles.markJ}`} title="跳跃视界">
        <Icon name="tools-sparkles" size={18} aria-hidden="true" />
      </span>
    </div>
  );
}

export function VipPage() {
  const navigate = useNavigate();
  const { locale, t } = useLocale();
  const zh = locale.startsWith("zh");
  const copy = zh ? PAGE_COPY.zh : PAGE_COPY.en;
  const faqItems = zh ? FAQ_ITEMS.zh : FAQ_ITEMS.en;
  const [tab, setTab] = useState<PlanTab>("individual");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("year");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const plans = useMemo(() => plansFor(tab), [tab]);

  const cycleLabel = (cycle: BillingCycle) =>
    cycle === "month" ? copy.cycleMonth : cycle === "quarter" ? copy.cycleQuarter : copy.cycleYear;

  const billingNote = (plan: PlanCard) => {
    if (plan.talk) return plan.billing;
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

  return (
    <div className={styles.page}>
    <button
      type="button"
      className={styles.pageClose}
      aria-label={t.top.closeVip}
      onClick={() => navigate(-1)}
    >
      <Icon name="indicators-circle-x" size={16} aria-hidden="true" />
    </button>
    <div className={styles.root}>
      <div className={styles.inner}>
        <section className={styles.banner} aria-label={copy.bannerAria}>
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
        </section>

        <div className={styles.headingRow}>
          <h2 className={styles.chooseTitle}>{copy.chooseTitle}</h2>
        </div>

        <div className={styles.controls}>
          <div className={styles.topupRow}>
            <button type="button" className={styles.topupBtn}>
              <Icon name="money-wallet" size={15} className={styles.walletIcon} aria-hidden="true" />
              {copy.topup}
            </button>
            <button type="button" className={styles.invoiceBtn} onClick={openOrders}>
              <Icon name="documents-file-pen-line" size={15} aria-hidden="true" />
              {copy.invoice}
            </button>
          </div>

          <div className={styles.tabs} role="tablist" aria-label={copy.chooseTitle}>
            {TABS.map((item) => {
              const active = tab === item.value;
              const label = item.labelKey === "individual" ? copy.tabIndividual : copy.tabTeam;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`${styles.tab}${active ? ` ${styles.tabActive}` : ""}`}
                  onClick={() => setTab(item.value)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className={styles.billingCycles} role="radiogroup" aria-label={copy.cycleAria}>
            {BILLING_CYCLES.map((cycle) => {
              const active = billingCycle === cycle;
              return (
                <button
                  key={cycle}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`${styles.billingCycle}${active ? ` ${styles.billingCycleActive}` : ""}`}
                  onClick={() => setBillingCycle(cycle)}
                >
                  {cycleLabel(cycle)}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.grid} data-count={plans.length}>
          {plans.map((plan) => (
            <div key={plan.id} className={styles.planCol}>
            <article
              className={`${styles.card}${plan.popular ? ` ${styles.cardPopular}` : ""}`}
            >
              {plan.popular ? (
                <div className={styles.popularRibbon}>{copy.popular}</div>
              ) : (
                <div className={styles.popularSpacer} aria-hidden="true" />
              )}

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
                  {plan.creditsMode === "fixed" ? (
                    <div className={styles.creditsBox}>{plan.credits}</div>
                  ) : null}
                  {plan.creditsMode === "select" ? (
                    <label className={styles.creditsSelect}>
                      <span className={styles.srOnly}>{plan.name} credits per month</span>
                      <select defaultValue={plan.credits}>
                        <option value={plan.credits}>{plan.credits}</option>
                        <option value="Higher tier (preview)">Higher tier (preview)</option>
                      </select>
                    </label>
                  ) : null}
                  {plan.creditsMode === "input" ? (
                    <label className={styles.creditsInput}>
                      <span className={styles.srOnly}>{plan.credits}</span>
                      <input type="text" defaultValue="" placeholder={plan.credits} />
                    </label>
                  ) : null}
                </div>

                <button type="button" className={styles.cta}>
                  {plan.cta}
                </button>
                {plan.save ? <p className={styles.save}>{plan.save}</p> : <p className={styles.saveGhost} />}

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
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <CheckIcon />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
            </div>
          ))}
        </div>
      </div>
    </div>

    <section className={styles.faq} aria-labelledby="vip-faq-title">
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
              <div key={item.question} className={styles.faqItem} data-open={open || undefined}>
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
              </div>
            );
          })}
        </div>
      </div>
    </section>
    </div>
  );
}
