import { useEffect, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Link } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import appStyles from "./AppShell.module.css";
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
    modelCredits: "专属模型积分",
    recent: "最近消耗记录",
    quick: "快捷充值",
    credits: "积分",
    more: "查看更多",
    less: "收起",
    topUp: "更多套餐",
    buy: "充值",
    buyAria: "购买积分",
  },
  en: {
    remaining: "Credits left",
    modelCredits: "Model credits",
    recent: "Recent activity",
    quick: "Quick top-up",
    credits: "credits",
    more: "View more",
    less: "Show less",
    topUp: "More plans",
    buy: "Buy",
    buyAria: "Buy credits",
  },
};

export const WALLET_BALANCE = "19,000";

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

const PREVIEW = 5;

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
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), 80);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setOpen(false);
      setExpanded(false);
    }, 160);
  };

  const rows = expanded ? CREDIT_RECORDS : CREDIT_RECORDS.slice(0, PREVIEW);
  const format = new Intl.NumberFormat(locale);
  const chipAria = ariaLabel || `${copy.remaining} ${points}`;

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        window.clearTimeout(timer.current);
        setOpen(next);
        if (!next) setExpanded(false);
      }}
    >
      <Popover.Anchor asChild>
        <Link
          className={appStyles.walletPoints}
          to="/points"
          aria-label={chipAria}
          onPointerEnter={show}
          onPointerLeave={hide}
          onFocus={show}
          onBlur={hide}
        >
          <UseAnimIcon name="money-coins" size={16} aria-hidden="true" />
          <span className={appStyles.walletPointsValue}>{points}</span>
        </Link>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          className={styles.panel}
          side="bottom"
          align="start"
          sideOffset={10}
          collisionPadding={12}
          aria-label={copy.remaining}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onPointerEnter={show}
          onPointerLeave={hide}
        >
          <div className={styles.balanceRow}>
            <div className={styles.balance}>
              <span className={styles.balanceLabel}>{copy.remaining}</span>
              <strong className={styles.balanceValue}>{points}</strong>
            </div>
            <Link
              className={styles.buy}
              to="/points?tab=buy"
              aria-label={copy.buyAria}
              onClick={() => setOpen(false)}
            >
              <UseAnimIcon name="indicators-plus" size={14} aria-hidden="true" />
              <span>{copy.buy}</span>
            </Link>
          </div>

          {modelBuckets.length > 0 ? (
            <div className={styles.modelBlock}>
              <h3 className={styles.heading}>{copy.modelCredits}</h3>
              <ul className={styles.modelList}>
                {modelBuckets.map((bucket) => (
                  <li key={bucket.id} className={styles.modelRow}>
                    <span className={styles.modelName}>{bucket.name[lang]}</span>
                    <strong className={styles.modelAmount}>{bucket.amount}</strong>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <h3 className={styles.heading}>{copy.quick}</h3>
          <div className={styles.packs}>
            {CREDIT_PACKS.map((pack) => (
              <Link
                key={pack.id}
                className={styles.pack}
                to={`/points?pack=${pack.credits}`}
                onClick={() => setOpen(false)}
              >
                <strong>+{format.format(pack.credits)}</strong>
                <span>{pack.price[lang]}</span>
              </Link>
            ))}
          </div>

          <h3 className={styles.heading}>{copy.recent}</h3>
          <ul className={styles.list} data-expanded={expanded || undefined}>
            {rows.map((row) => (
              <li key={row.id} className={styles.row}>
                <span className={styles.rowText}>
                  <span className={styles.rowTitle}>{row.title[lang]}</span>
                  <span className={styles.rowWhen}>{row.when[lang]}</span>
                </span>
                <span className={styles.rowDelta} data-sign={row.delta > 0 ? "plus" : "minus"}>
                  {row.delta > 0 ? "+" : "−"}
                  {format.format(Math.abs(row.delta))}
                </span>
              </li>
            ))}
          </ul>

          <div className={styles.foot}>
            <Link className={styles.more} to="/points?tab=usage" onClick={() => setOpen(false)}>
              {copy.more}
            </Link>
            <Link className={styles.topUp} to="/points?tab=buy" onClick={() => setOpen(false)}>
              {copy.topUp}
            </Link>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
