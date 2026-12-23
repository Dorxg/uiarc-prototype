import { useEffect, useMemo, useState } from "react";
import { toast } from "@/components/arc/toast/toast";
import { createPortal } from "react-dom";
import * as Popover from "@radix-ui/react-popover";
import { Button } from "@/components/arc/button/button";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import styles from "./CreditLedgerDialog.module.css";

type LedgerKind = "spend" | "earn" | "expire" | "refund";
type FeatureId = "video" | "image" | "model" | "checkin" | "topup" | "activity";
type RangeKey = "7d" | "30d" | "all";
type ScopeKey = "personal" | "team";
type FeatureFilter = "all" | FeatureId;
type KindFilter = "all" | LedgerKind;

export type CreditLedgerEntry = {
  id: string;
  /** Local wall-clock time, `YYYY-MM-DDTHH:mm`. */
  at: string;
  delta: number;
  kind: LedgerKind;
  feature: FeatureId;
  /** Credit pool: general / exclusive / promo. */
  pool: "general" | "exclusive" | "promo";
  /** Model when spending general credits; exclusive pool name when pool is exclusive. */
  model?: string;
  project: { zh: string; en: string };
  member: string;
  file?: { zh: string; en: string };
  reason: { zh: string; en: string };
};

export const CREDIT_LEDGER: CreditLedgerEntry[] = [
  {
    id: "l1",
    at: "2026-12-21T11:02",
    delta: -120,
    kind: "spend",
    feature: "video",
    pool: "general",
    model: "Seedance 2.0",
    project: { zh: "都市情感短剧", en: "Urban Romance Drama" },
    member: "用户0123",
    file: { zh: "EP03_镜头02.mp4", en: "EP03_shot02.mp4" },
    reason: { zh: "1080p · 8s 短片", en: "1080p · 8s clip" },
  },
  {
    id: "l2",
    at: "2026-12-21T10:50",
    delta: 20,
    kind: "earn",
    feature: "checkin",
    pool: "general",
    project: { zh: "个人账户", en: "Personal" },
    member: "用户0123",
    reason: { zh: "连续第 5 天 · 额外奖励", en: "Day 5 streak bonus" },
  },
  {
    id: "l3",
    at: "2026-12-21T09:42",
    delta: -45,
    kind: "spend",
    feature: "model",
    pool: "general",
    model: "Nano Banana 3",
    project: { zh: "都市情感短剧", en: "Urban Romance Drama" },
    member: "用户0123",
    file: { zh: "分镜脚本_v2.docx", en: "Storyboard_v2.docx" },
    reason: { zh: "剧本扩写 · 分镜提示词", en: "Script & storyboard prompts" },
  },
  {
    id: "l4",
    at: "2026-12-21T09:15",
    delta: 80,
    kind: "refund",
    feature: "video",
    pool: "exclusive",
    model: "wan3",
    project: { zh: "夜行者 · 预告片", en: "Nightwalker Trailer" },
    member: "林川",
    file: { zh: "NW_预告_v1.mp4", en: "NW_trailer_v1.mp4" },
    reason: { zh: "视频生成失败自动退回", en: "Auto-refund (failed video task)" },
  },
  {
    id: "l5",
    at: "2026-12-20T18:40",
    delta: -80,
    kind: "spend",
    feature: "video",
    pool: "exclusive",
    model: "wan3",
    project: { zh: "夜行者 · 预告片", en: "Nightwalker Trailer" },
    member: "林川",
    file: { zh: "NW_预告_v2.mp4", en: "NW_trailer_v2.mp4" },
    reason: { zh: "图生视频 · 高清 5s", en: "Image to video · HD 5s" },
  },
  {
    id: "l6",
    at: "2026-12-20T18:12",
    delta: -36,
    kind: "spend",
    feature: "image",
    pool: "exclusive",
    model: "HappyWan",
    project: { zh: "国风转绘实验", en: "Ink-wash Style Lab" },
    member: "苏禾",
    file: { zh: "角色立绘_苏禾.png", en: "Character_portrait.png" },
    reason: { zh: "分镜关键帧 × 6", en: "Storyboard keyframes × 6" },
  },
  {
    id: "l7",
    at: "2026-12-20T09:05",
    delta: 20,
    kind: "earn",
    feature: "checkin",
    pool: "general",
    project: { zh: "个人账户", en: "Personal" },
    member: "用户0123",
    reason: { zh: "第 12 天 · 基础奖励", en: "Day 12 base reward" },
  },
  {
    id: "l8",
    at: "2026-12-19T20:18",
    delta: -64,
    kind: "spend",
    feature: "model",
    pool: "general",
    model: "Seedance 2.0",
    project: { zh: "品牌片 · 冬季企划", en: "Winter Brand Film" },
    member: "林川",
    file: { zh: "冬季企划_风格迁移.mp4", en: "Winter_style_transfer.mp4" },
    reason: { zh: "批量风格迁移 × 12", en: "Batch style transfer × 12" },
  },
  {
    id: "l9",
    at: "2026-12-18T00:00",
    delta: -50,
    kind: "expire",
    feature: "activity",
    pool: "promo",
    project: { zh: "个人账户", en: "Personal" },
    member: "用户0123",
    reason: { zh: "11 月活动批次到期", en: "Nov promo batch expired" },
  },
  {
    id: "l10",
    at: "2026-12-08T10:00",
    delta: 2000,
    kind: "earn",
    feature: "topup",
    pool: "general",
    project: { zh: "个人账户", en: "Personal" },
    member: "用户0123",
    reason: { zh: "订单 #20261208 支付成功", en: "Order #20261208 paid" },
  },
  {
    id: "l11",
    at: "2026-12-08T09:20",
    delta: -160,
    kind: "spend",
    feature: "video",
    pool: "general",
    model: "Veo 3.1",
    project: { zh: "夜行者 · 预告片", en: "Nightwalker Trailer" },
    member: "用户0123",
    file: { zh: "预告_镜头07.mp4", en: "Trailer_shot07.mp4" },
    reason: { zh: "电影级镜头 · 4K 10s", en: "Cinematic shot · 4K 10s" },
  },
  {
    id: "l12",
    at: "2026-12-06T20:08",
    delta: 200,
    kind: "earn",
    feature: "activity",
    pool: "promo",
    project: { zh: "个人账户", en: "Personal" },
    member: "用户0123",
    reason: { zh: "邀请好友注册奖励", en: "Friend signup reward" },
  },
  {
    id: "l13",
    at: "2026-12-21T14:28",
    delta: -96,
    kind: "spend",
    feature: "video",
    pool: "general",
    model: "Seedance 2.0",
    project: { zh: "都市情感短剧", en: "Urban Romance Drama" },
    member: "用户0123",
    file: { zh: "EP03_镜头05.mp4", en: "EP03_shot05.mp4" },
    reason: { zh: "720p · 6s 补拍", en: "720p · 6s retake" },
  },
  {
    id: "l14",
    at: "2026-12-21T13:05",
    delta: -28,
    kind: "spend",
    feature: "image",
    pool: "general",
    model: "HappyWan",
    project: { zh: "都市情感短剧", en: "Urban Romance Drama" },
    member: "用户0123",
    file: { zh: "角色参考_男主.png", en: "Lead_ref.png" },
    reason: { zh: "角色定妆图 × 4", en: "Character look refs × 4" },
  },
  {
    id: "l15",
    at: "2026-12-20T21:40",
    delta: 80,
    kind: "refund",
    feature: "video",
    pool: "general",
    model: "Veo 3.1",
    project: { zh: "夜行者 · 预告片", en: "Nightwalker Trailer" },
    member: "用户0123",
    file: { zh: "预告_镜头03.mp4", en: "Trailer_shot03.mp4" },
    reason: { zh: "超时失败自动退回", en: "Timeout auto-refund" },
  },
  {
    id: "l16",
    at: "2026-12-20T21:12",
    delta: -80,
    kind: "spend",
    feature: "video",
    pool: "general",
    model: "Veo 3.1",
    project: { zh: "夜行者 · 预告片", en: "Nightwalker Trailer" },
    member: "用户0123",
    file: { zh: "预告_镜头03.mp4", en: "Trailer_shot03.mp4" },
    reason: { zh: "4K · 8s 氛围镜头", en: "4K · 8s mood shot" },
  },
  {
    id: "l17",
    at: "2026-12-20T16:33",
    delta: -52,
    kind: "spend",
    feature: "model",
    pool: "general",
    model: "Nano Banana 3",
    project: { zh: "品牌片 · 冬季企划", en: "Winter Brand Film" },
    member: "用户0123",
    file: { zh: "旁白脚本_v3.txt", en: "VO_script_v3.txt" },
    reason: { zh: "旁白润色 · 3 轮", en: "VO polish · 3 passes" },
  },
  {
    id: "l18",
    at: "2026-12-19T11:18",
    delta: -40,
    kind: "spend",
    feature: "image",
    pool: "exclusive",
    model: "HappyWan",
    project: { zh: "国风转绘实验", en: "Ink-wash Style Lab" },
    member: "用户0123",
    file: { zh: "场景_茶馆夜景.png", en: "Scene_teahouse_night.png" },
    reason: { zh: "场景氛围板 × 3", en: "Mood boards × 3" },
  },
  {
    id: "l19",
    at: "2026-12-19T09:02",
    delta: 20,
    kind: "earn",
    feature: "checkin",
    pool: "general",
    project: { zh: "个人账户", en: "Personal" },
    member: "用户0123",
    reason: { zh: "第 11 天 · 基础奖励", en: "Day 11 base reward" },
  },
  {
    id: "l20",
    at: "2026-12-18T17:55",
    delta: -140,
    kind: "spend",
    feature: "video",
    pool: "exclusive",
    model: "wan3",
    project: { zh: "都市情感短剧", en: "Urban Romance Drama" },
    member: "用户0123",
    file: { zh: "EP02_高潮段.mp4", en: "EP02_climax.mp4" },
    reason: { zh: "专属池 · 1080p 12s", en: "Exclusive pool · 1080p 12s" },
  },
  {
    id: "l21",
    at: "2026-12-18T15:20",
    delta: -18,
    kind: "spend",
    feature: "model",
    pool: "general",
    model: "Seedance 2.0",
    project: { zh: "都市情感短剧", en: "Urban Romance Drama" },
    member: "用户0123",
    file: { zh: "分镜提示词库.md", en: "Prompt_library.md" },
    reason: { zh: "镜头提示词批量生成", en: "Batch shot prompts" },
  },
  {
    id: "l22",
    at: "2026-12-17T22:08",
    delta: -72,
    kind: "spend",
    feature: "video",
    pool: "general",
    model: "Kling 2.5",
    project: { zh: "夜行者 · 预告片", en: "Nightwalker Trailer" },
    member: "用户0123",
    file: { zh: "预告_转场A.mp4", en: "Trailer_transition_A.mp4" },
    reason: { zh: "图生视频 · 转场测试", en: "I2V · transition test" },
  },
  {
    id: "l23",
    at: "2026-12-17T09:00",
    delta: 20,
    kind: "earn",
    feature: "checkin",
    pool: "general",
    project: { zh: "个人账户", en: "Personal" },
    member: "用户0123",
    reason: { zh: "第 9 天 · 基础奖励", en: "Day 9 base reward" },
  },
  {
    id: "l24",
    at: "2026-12-16T19:44",
    delta: -55,
    kind: "spend",
    feature: "image",
    pool: "general",
    model: "Nano Banana 3",
    project: { zh: "品牌片 · 冬季企划", en: "Winter Brand Film" },
    member: "用户0123",
    file: { zh: "产品静物_v1.png", en: "Product_still_v1.png" },
    reason: { zh: "产品静物生成 × 8", en: "Product stills × 8" },
  },
  {
    id: "l25",
    at: "2026-12-15T12:30",
    delta: 500,
    kind: "earn",
    feature: "activity",
    pool: "promo",
    project: { zh: "个人账户", en: "Personal" },
    member: "用户0123",
    reason: { zh: "周末创作挑战奖励", en: "Weekend create challenge" },
  },
  {
    id: "l26",
    at: "2026-12-14T08:15",
    delta: -110,
    kind: "spend",
    feature: "video",
    pool: "general",
    model: "Seedance 2.0",
    project: { zh: "国风转绘实验", en: "Ink-wash Style Lab" },
    member: "用户0123",
    file: { zh: "水墨转场_01.mp4", en: "Ink_transition_01.mp4" },
    reason: { zh: "风格迁移短片 · 5s", en: "Style-transfer clip · 5s" },
  },
  {
    id: "l27",
    at: "2026-12-10T18:00",
    delta: -33,
    kind: "spend",
    feature: "model",
    pool: "general",
    model: "Nano Banana 3",
    project: { zh: "夜行者 · 预告片", en: "Nightwalker Trailer" },
    member: "用户0123",
    file: { zh: "预告文案_v4.docx", en: "Trailer_copy_v4.docx" },
    reason: { zh: "预告文案改写", en: "Trailer copy rewrite" },
  },
  {
    id: "l28",
    at: "2026-12-05T00:00",
    delta: -30,
    kind: "expire",
    feature: "activity",
    pool: "promo",
    project: { zh: "个人账户", en: "Personal" },
    member: "用户0123",
    reason: { zh: "10 月签到批次到期", en: "Oct check-in batch expired" },
  },
];

const DAY = 86_400_000;
const PAGE_SIZE_OPTIONS = [6, 10, 20, 50] as const;
const NOW = new Date("2026-12-21T16:00").getTime();

const COPY = {
  zh: {
    title: "使用记录",
    subtitle: "查看积分使用情况、明细和模型消耗分布",
    close: "关闭",
    vip: "开通会员",
    exportCsv: "导出 CSV",
    exported: "已导出 CSV 明细",
    overview: "消耗概览",
    mixTitle: "模型占比",
    poolGeneral: "通用积分",
    poolPromo: "活动赠送",
    poolAllModels: "全部模型",
    balance: "当前可用积分",
    teamBalance: "团队可用余额",
    spent: "已消耗积分",
    refunded: "已退回积分",
    count: "总生成次数",
    records: "明细记录",
    ranges: { "7d": "近 7 天", "30d": "近 30 天", all: "全部时间" } as Record<RangeKey, string>,
    features: {
      all: "全部来源",
      video: "视频生成",
      image: "图片生成",
      model: "模型调用",
      checkin: "每日签到",
      topup: "积分充值",
      activity: "活动奖励",
    } as Record<FeatureFilter, string>,
    kinds: { all: "全部变动", spend: "消耗", refund: "退回", earn: "收入", expire: "过期" } as Record<KindFilter, string>,
    searchFeature: "搜索来源类型...",
    noFeatureMatch: "无匹配来源",
    searchRange: "搜索时间范围...",
    noRangeMatch: "无匹配范围",
    colCredits: "积分变动",
    colDetail: "项目与任务",
    colPool: "模型及积分类型",
    colFeature: "来源类型",
    colDate: "时间",
    unit: "积分",
    pageInfo: (p: number, t: number) => `第 ${p} 页，共 ${t} 页`,
    perPage: (n: number) => `${n} 条/页`,
    prev: "上一页",
    next: "下一页",
    empty: "当前筛选条件下暂无记录",
  },
  en: {
    title: "Usage History",
    subtitle: "Track credit balance, usage details and model breakdown",
    close: "Close",
    vip: "Upgrade",
    exportCsv: "Export CSV",
    exported: "CSV exported",
    overview: "Overview",
    mixTitle: "Model share",
    poolGeneral: "General",
    poolPromo: "Promo",
    poolAllModels: "All models",
    balance: "Available credits",
    teamBalance: "Team balance",
    spent: "Credits spent",
    refunded: "Refunded",
    count: "Generations",
    records: "Records",
    ranges: { "7d": "7 days", "30d": "30 days", all: "All time" } as Record<RangeKey, string>,
    features: {
      all: "All sources",
      video: "Video Gen",
      image: "Image Gen",
      model: "Model API",
      checkin: "Daily Check-in",
      topup: "Top-up",
      activity: "Promo",
    } as Record<FeatureFilter, string>,
    kinds: { all: "All changes", spend: "Spend", refund: "Refund", earn: "Earn", expire: "Expire" } as Record<KindFilter, string>,
    searchFeature: "Search sources...",
    noFeatureMatch: "No matching sources",
    searchRange: "Search range...",
    noRangeMatch: "No matching range",
    colCredits: "Credits",
    colDetail: "Project & Task",
    colPool: "Model & Credit Type",
    colFeature: "Source",
    colDate: "Time",
    unit: "credits",
    pageInfo: (p: number, t: number) => `Page ${p} of ${t}`,
    perPage: (n: number) => `${n} / page`,
    prev: "Previous",
    next: "Next",
    empty: "No matching records",
  },
};

function formatAt(at: string) {
  const [day, time] = at.split("T");
  const [, month, date] = day.split("-");
  return `${month}/${date} ${time}`;
}

function formatPoolLabel(
  entry: CreditLedgerEntry,
  labels: { general: string; promo: string; allModels: string },
) {
  if (entry.pool === "exclusive") return entry.model ?? "—";
  // Credits that were granted or expired aren't tied to one model: they work with any of them.
  return `${labels[entry.pool]} · ${entry.model ?? labels.allModels}`;
}

function mixKey(entry: CreditLedgerEntry) {
  if (entry.pool === "exclusive") return entry.model ?? "exclusive";
  if (entry.model) return entry.model;
  return entry.pool;
}

function mixLabel(entry: CreditLedgerEntry, labels: { general: string; promo: string }) {
  if (entry.pool === "exclusive") return { zh: entry.model ?? "专属", en: entry.model ?? "Exclusive" };
  if (entry.model) return { zh: entry.model, en: entry.model };
  if (entry.pool === "promo") return { zh: labels.promo, en: labels.promo };
  return { zh: labels.general, en: labels.general };
}

export function CreditLedgerDialog({
  open,
  points,
  scope = "personal",
  embedded = false,
  onClose,
  onOpenVip,
}: {
  open: boolean;
  points: string;
  scope?: ScopeKey;
  /** Render just the content, for use inside another panel. */
  embedded?: boolean;
  onClose: () => void;
  onOpenVip: () => void;
}) {
  const { locale } = useLocale();
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const format = new Intl.NumberFormat(locale);
  const [range, setRange] = useState<RangeKey>("7d");
  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeQuery, setRangeQuery] = useState("");
  const [feature, setFeature] = useState<FeatureFilter>("all");
  const [featureOpen, setFeatureOpen] = useState(false);
  const [featureQuery, setFeatureQuery] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [kindOpen, setKindOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZE_OPTIONS[0]);
  const [pageSizeOpen, setPageSizeOpen] = useState(false);

  useEffect(() => {
    if (!open || embedded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, embedded, onClose]);

  const currentBalance = useMemo(() => {
    const parsed = Number(points.replace(/,/g, ""));
    return Number.isFinite(parsed) ? parsed : 19000;
  }, [points]);

  const scopedRows = useMemo(() => {
    const base = scope === "team" ? 104500 : currentBalance;
    const source = scope === "team" ? CREDIT_LEDGER : CREDIT_LEDGER.filter((e) => e.member === "用户0123");
    let running = base;
    return source.map((entry) => {
      const after = running;
      running -= entry.delta;
      return { ...entry, balanceAfter: after };
    });
  }, [scope, currentBalance]);

  if (!open || typeof document === "undefined") return null;

  const rangeStart = range === "7d" ? NOW - 7 * DAY : range === "30d" ? NOW - 30 * DAY : -Infinity;
  const inRange = scopedRows.filter((entry) => new Date(entry.at).getTime() >= rangeStart);
  const spent = inRange.filter((e) => e.kind === "spend").reduce((s, e) => s - e.delta, 0);
  const refunded = inRange.filter((e) => e.kind === "refund").reduce((s, e) => s + e.delta, 0);
  const generations = inRange.filter((e) => e.kind === "spend").length;

  const mix = (() => {
    const poolLabels = { general: copy.poolGeneral, promo: copy.poolPromo };
    const totals = new Map<string, { label: { zh: string; en: string }; amount: number }>();
    inRange
      .filter((e) => e.kind === "spend")
      .forEach((e) => {
        const key = mixKey(e);
        const cur = totals.get(key) ?? { label: mixLabel(e, poolLabels), amount: 0 };
        cur.amount += -e.delta;
        totals.set(key, cur);
      });
    const list = [...totals.values()].sort((a, b) => b.amount - a.amount);
    const sum = list.reduce((s, item) => s + item.amount, 0) || 1;
    return list.map((item) => ({ ...item, pct: Math.round((item.amount / sum) * 100) }));
  })();

  const filtered = inRange.filter(
    (e) => (feature === "all" || e.feature === feature) && (kind === "all" || e.kind === kind),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const shown = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const isTeam = scope === "team";

  const resetPage = () => setPage(1);

  const content = (
    <>
        <header className={styles.head}>
          <div className={styles.headLeft}>
            {embedded ? null : (
              <div className={styles.titleRow}>
                <h2 className={styles.title}>{copy.title}</h2>
              </div>
            )}
            <p className={styles.subtitle}>{copy.subtitle}</p>
          </div>

          <div className={styles.headActions}>
            <Popover.Root
              open={rangeOpen}
              onOpenChange={(next) => {
                setRangeOpen(next);
                if (!next) setRangeQuery("");
              }}
            >
              <Popover.Trigger asChild>
                <button type="button" className={styles.dropdownTrigger}>
                  <UseAnimIcon name="schedule-calendar" size={13} hoverPlay={false} aria-hidden="true" />
                  <span>{copy.ranges[range]}</span>
                  <UseAnimIcon name="arrows-chevron-down" size={13} hoverPlay={false} aria-hidden="true" />
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content className={styles.dropdownMenu} align="end" sideOffset={6}>
                  <div className={styles.dropdownSearch}>
                    <UseAnimIcon name="tools-search" size={13} hoverPlay={false} aria-hidden="true" />
                    <input
                      type="text"
                      className={styles.dropdownInput}
                      placeholder={copy.searchRange}
                      value={rangeQuery}
                      onChange={(event) => setRangeQuery(event.target.value)}
                      autoFocus
                    />
                  </div>
                  {(() => {
                    const q = rangeQuery.trim().toLowerCase();
                    const keys = (["7d", "30d", "all"] as RangeKey[]).filter(
                      (key) => !q || copy.ranges[key].toLowerCase().includes(q),
                    );
                    if (keys.length === 0) {
                      return <div className={styles.dropdownEmpty}>{copy.noRangeMatch}</div>;
                    }
                    return keys.map((key) => (
                      <button
                        key={key}
                        type="button"
                        className={styles.dropdownItem}
                        data-selected={range === key || undefined}
                        onClick={() => {
                          setRange(key);
                          setRangeOpen(false);
                          setRangeQuery("");
                          resetPage();
                        }}
                      >
                        <span>{copy.ranges[key]}</span>
                        {range === key ? (
                          <UseAnimIcon name="indicators-check" size={13} hoverPlay={false} aria-hidden="true" />
                        ) : null}
                      </button>
                    ));
                  })()}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
            {isTeam ? (
              <Button type="button" variant="secondary" size="sm" className={styles.pillAction} onClick={() => toast.success(copy.exported)}>
                {copy.exportCsv}
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                className={styles.pillAction}
                onClick={() => {
                  onClose();
                  onOpenVip();
                }}
              >
                <UseAnimIcon name="tools-crown" size={14} type="duotone" aria-hidden="true" />
                <span>{copy.vip}</span>
              </Button>
            )}
            {embedded ? null : (
              <button type="button" className={styles.close} aria-label={copy.close} onClick={onClose}>
                <UseAnimIcon name="indicators-x" size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </header>

        <div className={styles.body}>
          <section className={styles.sectionCard} aria-label={copy.overview}>
            <div className={styles.tiles}>
              <div className={styles.tile}>
                <span className={styles.tileIcon} aria-hidden="true">
                  <UseAnimIcon name="money-credits" size={17} />
                </span>
                <div className={styles.tileText}>
                  <strong className={styles.tileValue}>{isTeam ? format.format(104500) : points}</strong>
                  <span className={styles.tileLabel}>{isTeam ? copy.teamBalance : copy.balance}</span>
                </div>
              </div>

              <div className={styles.tile}>
                <span className={styles.tileIcon} aria-hidden="true">
                  <UseAnimIcon name="money-dollar-sign" size={17} />
                </span>
                <div className={styles.tileText}>
                  <strong className={styles.tileValue}>{format.format(spent)}</strong>
                  <span className={styles.tileLabel}>{copy.spent}</span>
                </div>
              </div>

              <div className={styles.tile}>
                <span className={styles.tileIcon} aria-hidden="true">
                  <UseAnimIcon name="schedule-refresh-cw" size={17} />
                </span>
                <div className={styles.tileText}>
                  <strong className={styles.tileValue}>{format.format(refunded)}</strong>
                  <span className={styles.tileLabel}>{copy.refunded}</span>
                </div>
              </div>

              <div className={styles.tile}>
                <span className={styles.tileIcon} aria-hidden="true">
                  <UseAnimIcon name="tools-sparkles" size={17} />
                </span>
                <div className={styles.tileText}>
                  <strong className={styles.tileValue}>{format.format(generations)}</strong>
                  <span className={styles.tileLabel}>{copy.count}</span>
                </div>
              </div>
            </div>

            {mix.length > 0 ? (
              <div className={styles.mixWrap}>
                <span className={styles.mixTitle}>{copy.mixTitle}</span>
                <div className={styles.mixBar} aria-hidden="true">

                  {mix.map((item, index) => (
                    <span
                      key={item.label.zh}
                      className={styles.mixSeg}
                      data-idx={index % 6}
                      style={{ width: `${item.pct}%` }}
                    />
                  ))}
                </div>
                <ul className={styles.mixList}>
                  {mix.map((item, index) => (
                    <li key={item.label.zh} className={styles.mixItem}>
                      <span className={styles.mixDot} data-idx={index % 6} aria-hidden="true" />
                      <span>{item.label[lang]}</span>
                      <strong>{item.pct}%</strong>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          <section className={styles.sectionCard} aria-label={copy.records}>
            <div className={styles.recordsHead}>
              <div className={styles.recordsTitleWrap}>
                <span className={styles.recordsTitle}>{copy.records}</span>
                <span className={styles.countBadge}>{filtered.length}</span>
              </div>

              <div className={styles.filterBar}>
                <Popover.Root open={kindOpen} onOpenChange={setKindOpen}>
                  <Popover.Trigger asChild>
                    <button
                      type="button"
                      className={styles.dropdownTrigger}
                      data-active={kind !== "all" || undefined}
                    >
                      <span>{copy.kinds[kind]}</span>
                      <UseAnimIcon name="arrows-chevron-down" size={13} hoverPlay={false} aria-hidden="true" />
                    </button>
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Content className={styles.dropdownMenu} align="end" sideOffset={6}>
                      {(["all", "spend", "refund", "earn", "expire"] as KindFilter[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          className={styles.dropdownItem}
                          data-selected={kind === key || undefined}
                          onClick={() => {
                            setKind(key);
                            setKindOpen(false);
                            resetPage();
                          }}
                        >
                          <span>{copy.kinds[key]}</span>
                          {kind === key ? (
                            <UseAnimIcon name="indicators-check" size={13} hoverPlay={false} aria-hidden="true" />
                          ) : null}
                        </button>
                      ))}
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>

                <Popover.Root
                  open={featureOpen}
                  onOpenChange={(next) => {
                    setFeatureOpen(next);
                    if (!next) setFeatureQuery("");
                  }}
                >
                  <Popover.Trigger asChild>
                    <button
                      type="button"
                      className={styles.dropdownTrigger}
                      data-active={feature !== "all" || undefined}
                    >
                      <span>{copy.features[feature]}</span>
                      <UseAnimIcon name="arrows-chevron-down" size={13} hoverPlay={false} aria-hidden="true" />
                    </button>
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Content className={styles.dropdownMenu} align="end" sideOffset={6}>
                      <div className={styles.dropdownSearch}>
                        <UseAnimIcon name="tools-search" size={13} hoverPlay={false} aria-hidden="true" />
                        <input
                          type="text"
                          className={styles.dropdownInput}
                          placeholder={copy.searchFeature}
                          value={featureQuery}
                          onChange={(event) => setFeatureQuery(event.target.value)}
                          autoFocus
                        />
                      </div>
                      {(() => {
                        const q = featureQuery.trim().toLowerCase();
                        const keys = ([
                          "all",
                          "video",
                          "image",
                          "model",
                          "checkin",
                          "topup",
                          "activity",
                        ] as FeatureFilter[]).filter(
                          (key) => !q || copy.features[key].toLowerCase().includes(q),
                        );
                        if (keys.length === 0) {
                          return <div className={styles.dropdownEmpty}>{copy.noFeatureMatch}</div>;
                        }
                        return keys.map((key) => (
                          <button
                            key={key}
                            type="button"
                            className={styles.dropdownItem}
                            data-selected={feature === key || undefined}
                            onClick={() => {
                              setFeature(key);
                              setFeatureOpen(false);
                              setFeatureQuery("");
                              resetPage();
                            }}
                          >
                            <span>{copy.features[key]}</span>
                            {feature === key ? (
                              <UseAnimIcon name="indicators-check" size={13} hoverPlay={false} aria-hidden="true" />
                            ) : null}
                          </button>
                        ));
                      })()}
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>
              </div>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">{copy.colCredits}</th>
                    <th scope="col">{copy.colDetail}</th>
                    <th scope="col">{copy.colPool}</th>
                    <th scope="col">{copy.colFeature}</th>
                    <th scope="col" className={styles.alignRight}>{copy.colDate}</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((entry) => (
                    <tr key={entry.id}>
                      <td>
                        <div className={styles.creditCell}>
                          <strong className={styles.delta} data-kind={entry.kind}>
                            {entry.delta > 0 ? "+" : "−"}
                            {format.format(Math.abs(entry.delta))} {copy.unit}
                          </strong>
                        </div>
                      </td>
                      <td>
                        <div className={styles.detailCell}>
                          <span className={styles.projectLine}>
                            {entry.project[lang]}
                            {isTeam ? ` · ${entry.member}` : ""}
                          </span>
                          {entry.file ? (
                            <span className={styles.subMeta}>{entry.file[lang]}</span>
                          ) : null}
                        </div>
                      </td>
                      <td>
                        <span className={styles.poolText}>
                          {formatPoolLabel(entry, {
                            general: copy.poolGeneral,
                            promo: copy.poolPromo,
                            allModels: copy.poolAllModels,
                          })}
                        </span>
                      </td>
                      <td>
                        <span className={styles.sourceTag} data-feature={entry.feature}>
                          {copy.features[entry.feature]}
                        </span>
                      </td>
                      <td className={styles.alignRight}>
                        <span className={styles.dateText}>{formatAt(entry.at)}</span>
                      </td>
                    </tr>
                  ))}
                  {shown.length === 0 ? (
                    <tr>
                      <td className={styles.empty} colSpan={5}>
                        {copy.empty}
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <footer className={styles.pager}>
              <span className={styles.pageInfo}>{copy.pageInfo(currentPage, totalPages)}</span>
              <div className={styles.pageControls}>
                <Popover.Root open={pageSizeOpen} onOpenChange={setPageSizeOpen}>
                  <Popover.Trigger asChild>
                    <button type="button" className={styles.pageSizeTrigger}>
                      <span>{copy.perPage(pageSize)}</span>
                      <UseAnimIcon name="arrows-chevron-down" size={12} hoverPlay={false} aria-hidden="true" />
                    </button>
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Content className={styles.pageSizeMenu} side="top" align="end" sideOffset={6}>
                      {PAGE_SIZE_OPTIONS.map((size) => (
                        <button
                          key={size}
                          type="button"
                          className={styles.dropdownItem}
                          data-selected={pageSize === size || undefined}
                          onClick={() => {
                            setPageSize(size);
                            setPageSizeOpen(false);
                            resetPage();
                          }}
                        >
                          <span>{copy.perPage(size)}</span>
                          {pageSize === size ? (
                            <UseAnimIcon name="indicators-check" size={13} hoverPlay={false} aria-hidden="true" />
                          ) : null}
                        </button>
                      ))}
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>
                <div className={styles.pageNav}>
                  <button
                    type="button"
                    className={styles.navBtn}
                    aria-label={copy.prev}
                    disabled={currentPage <= 1}
                    onClick={() => setPage(Math.max(1, currentPage - 1))}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className={styles.navBtn}
                    aria-label={copy.next}
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                  >
                    ›
                  </button>
                </div>
              </div>
            </footer>
          </section>

        </div>
    </>
  );

  if (embedded) return <div className={styles.embedded}>{content}</div>;

  return createPortal(
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        onClick={(event) => event.stopPropagation()}
      >
        {content}
      </div>
    </div>,
    document.body,
  );
}
