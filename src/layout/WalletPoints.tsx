import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import * as Popover from "@radix-ui/react-popover";
import { Clock } from "lucide-react";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { PointsPage } from "@/pages/points/PointsPage";
import appStyles from "./AppShell.module.css";
import { CreditLedgerDialog } from "./CreditLedgerDialog";
import { Button } from "@/components/arc/button/button";
import styles from "./WalletPoints.module.css";

export type CreditRecord = {
  id: string;
  title: { zh: string; en: string };
  when: { zh: string; en: string };
  /** Negative = spent, positive = earned. */
  delta: number;
};

/** Exclusive model-credit buckets shown in the hover panel (may be multiple). */
export type ModelCreditBucket = {
  id: string;
  name: { zh: string; en: string };
  amount: string;
};

/* Prototype data: newest first. */
export const CREDIT_RECORDS: CreditRecord[] = [
  { id: "r1", title: { zh: "短视频生成 · Seedance 2.0", en: "Short video · Seedance 2.0" }, when: { zh: "刚刚", en: "Just now" }, delta: -120 },
  { id: "r2", title: { zh: "分镜图生成 × 6", en: "Storyboard images × 6" }, when: { zh: "12 分钟前", en: "12 min ago" }, delta: -36 },
  { id: "r3", title: { zh: "图生视频 · Kling 2.5 Turbo", en: "Image to video · Kling 2.5 Turbo" }, when: { zh: "1 小时前", en: "1 h ago" }, delta: -80 },
  { id: "r4", title: { zh: "每日登录奖励", en: "Daily check-in reward" }, when: { zh: "今天 09:02", en: "Today 09:02" }, delta: 20 },
  { id: "r5", title: { zh: "角色形象生成", en: "Character portrait" }, when: { zh: "昨天", en: "Yesterday" }, delta: -24 },
  { id: "r6", title: { zh: "剧本分析", en: "Script analysis" }, when: { zh: "昨天", en: "Yesterday" }, delta: -6 },
  { id: "r7", title: { zh: "积分充值", en: "Credit top-up" }, when: { zh: "12-08", en: "Dec 8" }, delta: 2000 },
  { id: "r8", title: { zh: "短视频生成 · Veo 3.1", en: "Short video · Veo 3.1" }, when: { zh: "12-08", en: "Dec 8" }, delta: -160 },
  { id: "r9", title: { zh: "全景场景生成", en: "Panorama scene" }, when: { zh: "12-07", en: "Dec 7" }, delta: -48 },
  { id: "r10", title: { zh: "邀请好友奖励", en: "Invite reward" }, when: { zh: "12-06", en: "Dec 6" }, delta: 200 },
  { id: "r11", title: { zh: "图片编辑 · Nano Banana", en: "Image edit · Nano Banana" }, when: { zh: "12-05", en: "Dec 5" }, delta: -12 },
  { id: "r12", title: { zh: "解说配音", en: "Narration voice-over" }, when: { zh: "12-04", en: "Dec 4" }, delta: -30 },
];

const COPY = {
  zh: {
    remaining: "剩余积分",
    panelTitle: "积分消耗详情",
    modelCredits: "专属模型积分",
    projectCol: "项目",
    projectLeft: "项目剩余",
    personalLeft: "个人剩余",
    shared: "共享",
    dedicated: "独立",
    unlimited: "不限额",
    expiringBanner: (amount: string, days: number) => `其中 ${amount} 积分将于 ${days} 天后到期`,
    more: "查看全部记录",
    topUp: "更多套餐",
    buy: "充值",
    buyAria: "购买积分",
  },
  en: {
    remaining: "Credits left",
    panelTitle: "Credit usage",
    modelCredits: "Model credits",
    projectCol: "Project",
    projectLeft: "Pool left",
    personalLeft: "Yours left",
    shared: "Shared",
    dedicated: "Dedicated",
    unlimited: "Unlimited",
    expiringBanner: (amount: string, days: number) => `${amount} credits expire in ${days}d`,
    more: "View all activity",
    topUp: "More plans",
    buy: "Buy",
    buyAria: "Buy credits",
  },
};

export type ProjectQuota = {
  id: string;
  name: { zh: string; en: string };
  used: number;
  limit: number;
  /** Remaining credits in the project pool across all members. */
  projectRemaining: number;
  /** Total quota pool of the project across all members (personal limit never exceeds this). */
  projectTotal: number;
  /** Quota pool mode: dedicated project pool or shared team pool. */
  poolType: "dedicated" | "shared";
  /** When true, personal spend has no per-member cap (bounded by projectRemaining). */
  unlimited?: boolean;
};

export const PROJECT_QUOTAS: ProjectQuota[] = [
  { id: "p1", name: { zh: "都市情感短剧", en: "Urban Romance Drama" }, used: 4200, limit: 8000, projectRemaining: 32000, projectTotal: 50000, poolType: "dedicated" },
  { id: "p2", name: { zh: "国风转绘实验", en: "Ink-wash Style Lab" }, used: 1850, limit: 5000, projectRemaining: 18500, projectTotal: 30000, poolType: "dedicated" },
  { id: "p3", name: { zh: "夜行者 · 预告片", en: "Nightwalker Trailer" }, used: 1000, limit: 80000, projectRemaining: 54000, projectTotal: 80000, poolType: "shared", unlimited: true },
];

export const WALLET_BALANCE = "19,000";
export const WALLET_EXPIRING = { amount: "2,400", days: 3 };

/** Prototype exclusive buckets — several models can each hold a balance. */
export const WALLET_MODEL_CREDIT_BUCKETS: ModelCreditBucket[] = [
  { id: "happywan", name: { zh: "HappyWan 专属", en: "HappyWan exclusive" }, amount: "2,000" },
  { id: "seedance", name: { zh: "Seedance 专属", en: "Seedance exclusive" }, amount: "1,200" },
  { id: "kling", name: { zh: "Kling 专属", en: "Kling exclusive" }, amount: "400" },
];

/** @deprecated Prefer WALLET_MODEL_CREDIT_BUCKETS — kept for callers that only need a sum string. */
export const WALLET_MODEL_CREDITS = WALLET_MODEL_CREDIT_BUCKETS.reduce((sum, bucket) => {
  const n = Number(bucket.amount.replace(/,/g, ""));
  return sum + (Number.isFinite(n) ? n : 0);
}, 0).toLocaleString("en-US");

/* Prototype packs for the quick top-up buttons. */
export const CREDIT_PACKS = [
  { id: "p1", credits: 1000, price: { zh: "¥10", en: "$1.5" } },
  { id: "p2", credits: 5000, price: { zh: "¥45", en: "$6.5" } },
  { id: "p3", credits: 20000, price: { zh: "¥160", en: "$22" } },
];

/** Top-bar credit balance: chip shows total remaining; hover opens the breakdown. */
export function WalletPoints({
  points,
  modelBuckets = WALLET_MODEL_CREDIT_BUCKETS,
  ariaLabel,
}: {
  points: string;
  /** Exclusive model-credit lines shown inside the hover panel. */
  modelBuckets?: ModelCreditBucket[];
  ariaLabel: string;
}) {
  const { locale } = useLocale();
  const navigate = useNavigate();
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const [open, setOpen] = useState(false);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<null | "buy">(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!drawerTab) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerTab(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerTab]);

  const show = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), 80);
  };
  const close = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };
  const openDrawer = (tab: "buy") => {
    close();
    setDrawerTab(tab);
  };
  const openLedger = () => {
    close();
    setLedgerOpen(true);
  };
  const closeLedger = useCallback(() => setLedgerOpen(false), []);

  const format = new Intl.NumberFormat(locale);
  const balance = Number(points.replace(/,/g, ""));
  const chipAria = ariaLabel || `${copy.remaining} ${points}`;

  return (
    <>
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        window.clearTimeout(timer.current);
        setOpen(next);
      }}
    >
      <Popover.Anchor asChild>
        <button
          type="button"
          className={appStyles.walletPoints}
          aria-label={chipAria}
          aria-haspopup="dialog"
          aria-expanded={open}
          onPointerEnter={show}
          onFocus={show}
          onClick={() => {
            window.clearTimeout(timer.current);
            openLedger();
          }}
        >
          <UseAnimIcon name="money-credits" size={16} aria-hidden="true" />
          <span className={appStyles.walletPointsValue}>{points}</span>
        </button>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          className={styles.panel}
          side="bottom"
          align="start"
          sideOffset={10}
          collisionPadding={12}
          aria-label={copy.panelTitle}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onPointerEnter={show}
          onPointerLeave={close}
        >
          <div className={styles.balanceRow}>
            <div className={styles.balance}>
              <span className={styles.balanceLabel}>{copy.remaining}</span>
              <strong className={styles.balanceValue}>{points}</strong>
            </div>
            <div className={styles.balanceActions}>
              <Button
                type="button"
                variant="primary"
                size="sm"
                aria-label={copy.buyAria}
                onClick={() => openDrawer("buy")}
              >
                <UseAnimIcon name="indicators-plus" size={14} aria-hidden="true" />
                <span>{copy.buy}</span>
              </Button>
              <button
                type="button"
                className={styles.close}
                onClick={close}
                aria-label={lang === "zh" ? "关闭" : "Close"}
              >
                <UseAnimIcon name="indicators-x" size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className={styles.expiryBanner} role="status">
            <Clock size={13} strokeWidth={2} aria-hidden="true" />
            <span>{copy.expiringBanner(WALLET_EXPIRING.amount, WALLET_EXPIRING.days)}</span>
          </div>

          {modelBuckets.length > 0 ? (
            <div className={styles.modelBlock}>
              <h3 className={styles.heading}>{copy.modelCredits}</h3>
              <ul className={styles.modelList}>
                {modelBuckets.map((bucket) => (
                  <li key={bucket.id} className={styles.modelRow}>
                    <span className={styles.modelName}>{bucket.name[lang].replace(/\s*(专属|exclusive)$/, "")}</span>
                    <strong className={styles.modelAmount}>{bucket.amount}</strong>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className={`${styles.modelBlock} ${styles.quotaBlock}`}>
            <div className={styles.quotaHead}>
              <h3 className={styles.heading}>{copy.projectCol}</h3>
              <span className={styles.heading}>{copy.projectLeft}</span>
              <span className={styles.heading}>{copy.personalLeft}</span>
            </div>
            <ul className={styles.quotaList} data-scrollable={PROJECT_QUOTAS.length > 5 || undefined}>
              {PROJECT_QUOTAS.map((project) => {
                const effectiveLimit = Math.min(project.limit, project.projectTotal);
                const personalLeft = Math.min(Math.max(0, effectiveLimit - project.used), project.projectRemaining);
                const canSpend = Math.min(balance, project.unlimited ? project.projectRemaining : personalLeft);
                const isShared = project.poolType === "shared";
                return (
                  <li key={project.id} className={styles.quotaRow}>
                    <span className={styles.quotaLeft}>
                      <span
                        className={styles.poolTag}
                        data-mode={project.poolType}
                      >
                        {isShared ? copy.shared : copy.dedicated}
                      </span>
                      <span className={styles.quotaName}>{project.name[lang]}</span>
                    </span>
                    <span className={styles.quotaPool}>{format.format(isShared ? canSpend : project.projectRemaining)}</span>
                    <strong className={styles.quotaMine} data-unlimited={project.unlimited || undefined}>
                      {project.unlimited ? copy.unlimited : format.format(personalLeft)}
                    </strong>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={styles.foot}>
            <button type="button" className={styles.more} onClick={openLedger}>
              {copy.more}
            </button>
            <button type="button" className={styles.topUp} onClick={() => openDrawer("buy")}>
              {copy.topUp}
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
    <CreditLedgerDialog
      open={ledgerOpen}
      points={points}
      onClose={closeLedger}
      onOpenVip={() => navigate("/vip")}
    />
    {drawerTab && typeof document !== "undefined"
      ? createPortal(
          <div className={styles.drawerBackdrop} onClick={() => setDrawerTab(null)}>
            <aside
              className={styles.drawer}
              role="dialog"
              aria-modal="true"
              aria-label={lang === "zh" ? "积分详情" : "Credits"}
              onClick={(event) => event.stopPropagation()}
            >
              <div className={styles.drawerHead}>
                <h2 className={styles.drawerTitle}>{lang === "zh" ? "积分中心" : "Credits"}</h2>
                <button
                  type="button"
                  className={styles.drawerClose}
                  aria-label={lang === "zh" ? "关闭" : "Close"}
                  onClick={() => setDrawerTab(null)}
                >
                  <UseAnimIcon name="indicators-x" size={16} aria-hidden="true" />
                </button>
              </div>
              <div className={styles.drawerBody}>
                <PointsPage
                  key={drawerTab}
                  initialTab={drawerTab}
                  onNavigateClose={() => setDrawerTab(null)}
                />
              </div>
            </aside>
          </div>,
          document.body,
        )
      : null}
    </>
  );
}
