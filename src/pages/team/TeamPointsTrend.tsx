import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { useLocale } from "@/i18n/LocaleProvider";
import styles from "./TeamPointsTrend.module.css";
import { useTr } from "./teamI18n";

/*
 * Historical points consumption (prototype data). The latest 30 days add up to `periodUsed`
 * so the chart agrees with the usage meter next to it. One point per day; hovering (or using
 * the arrow keys) shows that day's total. A single total line; the dashed rule is the daily average.
 */

const RANGES = [
  { value: "7", label: "7 天" },
  { value: "30", label: "30 天" },
  { value: "90", label: "90 天" },
];

const HISTORY_DAYS = 180;
const WEEK_FACTOR = [0.5, 1, 1.12, 1.18, 1.06, 0.96, 0.55]; // Sun..Sat
const VB_W = 1000;
const VB_H = 280;
const PAD_Y = 12;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Day = { date: Date; value: number };

function buildHistory(end: Date, periodUsed: number): Day[] {
  const rand = mulberry32(20260);
  const raw: Day[] = [];
  for (let i = 0; i < HISTORY_DAYS; i++) {
    const date = new Date(end);
    date.setDate(end.getDate() - (HISTORY_DAYS - 1 - i));
    const growth = 0.3 + 0.7 * (i / (HISTORY_DAYS - 1)) ** 1.4;
    const spike = rand() > 0.94 ? 1.7 : 1;
    raw.push({ date, value: growth * WEEK_FACTOR[date.getDay()] * (0.7 + rand() * 0.6) * spike });
  }
  const latest = raw.slice(-30).reduce((sum, d) => sum + d.value, 0);
  const k = periodUsed / latest;
  const days = raw.map((d) => ({ date: d.date, value: Math.max(1, Math.round(d.value * k)) }));
  const tail = days.slice(-30);
  const diff = periodUsed - tail.reduce((sum, d) => sum + d.value, 0);
  const peak = tail.reduce((best, d) => (d.value > best.value ? d : best), tail[0]);
  peak.value = Math.max(1, peak.value + diff);
  return days;
}

const fmt = (n: number) => n.toLocaleString("en-US");

export type TrendProject = { id: string; name: string; color: string };

function linePath(values: number[], top: number) {
  const n = values.length;
  if (!n) return "";
  const chartH = VB_H - PAD_Y * 2;
  return values
    .map((v, i) => {
      const x = n === 1 ? VB_W / 2 : (i / (n - 1)) * VB_W;
      const y = PAD_Y + chartH * (1 - Math.max(0, v) / top);
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function areaPath(values: number[], top: number) {
  const line = linePath(values, top);
  if (!line || values.length < 2) return "";
  return `${line} L${VB_W} ${VB_H - PAD_Y} L0 ${VB_H - PAD_Y} Z`;
}

export function TeamPointsTrend({ periodUsed }: { periodUsed: number; projects?: TrendProject[] }) {
  const tr = useTr();
  const { locale } = useLocale();
  const dateLocale = locale.startsWith("zh") ? "zh-CN" : "en-US";
  const dayLabel = (d: Date) => d.toLocaleDateString(dateLocale, { month: "numeric", day: "numeric" });
  const dayLong = (d: Date) => d.toLocaleDateString(dateLocale, { month: "long", day: "numeric", weekday: "short" });

  const [range, setRange] = useState("30");
  const [hover, setHover] = useState<number | null>(null);
  const plot = useRef<HTMLDivElement>(null);

  const history = useMemo(() => {
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    return buildHistory(end, periodUsed);
  }, [periodUsed]);

  const n = Number(range);
  const series = history.slice(-n);
  const previous = history.slice(-n * 2, -n);
  const total = series.reduce((sum, d) => sum + d.value, 0);
  const prevTotal = previous.reduce((sum, d) => sum + d.value, 0);
  const delta = prevTotal > 0 ? (total - prevTotal) / prevTotal : 0;
  const avg = Math.round(total / n);
  const peak = series.reduce((best, d) => (d.value > best.value ? d : best), series[0]);
  const top = Math.max(peak.value, 1);

  const totalSeries = useMemo(() => series.map((d) => d.value), [series]);
  const totalLine = useMemo(() => linePath(totalSeries, top), [totalSeries, top]);
  const totalArea = useMemo(() => areaPath(totalSeries, top), [totalSeries, top]);

  const active = hover !== null && hover < series.length ? hover : null;
  const activeDay = active === null ? null : series[active];
  const vsAvg = activeDay && avg > 0 ? (activeDay.value - avg) / avg : 0;
  const chartH = VB_H - PAD_Y * 2;
  const avgY = PAD_Y + chartH * (1 - avg / top);
  const activeX =
    active === null || series.length < 2 ? VB_W / 2 : (active / (series.length - 1)) * VB_W;
  const activeY =
    activeDay == null ? avgY : PAD_Y + chartH * (1 - activeDay.value / top);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = plot.current?.getBoundingClientRect();
    if (!box || !box.width) return;
    const ratio = Math.min(0.9999, Math.max(0, (event.clientX - box.left) / box.width));
    setHover(Math.floor(ratio * series.length));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = series.length - 1;
    const from = active ?? last;
    let next: number | null = null;
    if (event.key === "ArrowLeft") next = Math.max(0, from - 1);
    else if (event.key === "ArrowRight") next = Math.min(last, from + 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "Escape") setHover(null);
    if (next !== null) {
      event.preventDefault();
      setHover(next);
    }
  };

  const edge = active !== null && active > series.length * 0.55 ? "end" : undefined;
  const up = delta > 0.0005;
  const down = delta < -0.0005;
  const signed = (value: number) => `${value > 0.0005 ? "+" : value < -0.0005 ? "−" : ""}${Math.abs(value * 100).toFixed(0)}%`;

  return (
    <section className={styles.trend} aria-label={tr("历史积分消耗趋势")}>
      <div className={styles.head}>
        <div className={styles.summary}>
          <p className={styles.label}>{tr("历史消耗趋势")}</p>
          <p className={styles.figure}>
            <span className={styles.total}>{fmt(total)}</span>
            <span className={styles.unit}>{tr("积分 · 近 {0} 天", n)}</span>
            <span className={styles.delta} data-trend={up ? "up" : down ? "down" : "flat"} title={tr("与上一个相同时长的周期相比")}>
              {up ? "↑" : down ? "↓" : "–"} {Math.abs(delta * 100).toFixed(1)}%
            </span>
          </p>
        </div>
        <SegmentedControl
          label={tr("趋势区间")}
          value={range}
          onValueChange={(v) => {
            setRange(v);
            setHover(null);
          }}
          options={RANGES.map((item) => ({ ...item, label: tr(item.label) }))}
        />
      </div>

      <div
        ref={plot}
        className={styles.plot}
        data-dense={n > 30 ? "true" : undefined}
        tabIndex={0}
        role="img"
        aria-label={tr("近 {0} 天共消耗 {1} 积分，日均 {2}，峰值 {3}（{4}）。可用左右方向键查看每日数据。", n, fmt(total), fmt(avg), fmt(peak.value), dayLabel(peak.date))}
        onPointerMove={move}
        onPointerLeave={() => setHover(null)}
        onBlur={() => setHover(null)}
        onKeyDown={onKeyDown}
      >
        <div className={styles.floor} aria-hidden="true" />
        <svg className={styles.chart} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="trendTotalFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className={styles.area} d={totalArea} fill="url(#trendTotalFill)" />
          <path className={styles.totalLine} d={totalLine} />
          <line className={styles.avgRule} x1="0" x2={VB_W} y1={avgY} y2={avgY} />
          {active !== null ? (
            <>
              <line className={styles.guideRule} x1={activeX} x2={activeX} y1={PAD_Y} y2={VB_H - PAD_Y} />
              <circle className={styles.dot} cx={activeX} cy={activeY} r="5.5" />
            </>
          ) : null}
        </svg>
        <span className={styles.avgLine} style={{ top: `${(avgY / VB_H) * 100}%` }} aria-hidden="true">
          <em>{tr("日均")}</em>
        </span>

        {activeDay ? (
          <div
            className={styles.tip}
            data-edge={edge}
            style={{ left: `${((active! + 0.5) / series.length) * 100}%` }}
            role="status"
          >
            <span className={styles.tipTitle}>{dayLong(activeDay.date)}</span>
            <b className={styles.tipValue}>
              {fmt(activeDay.value)} <em>{tr("积分")}</em>
            </b>
            <dl className={styles.tipRows}>
              <div>
                <dt>{tr("较日均")}</dt>
                <dd data-trend={vsAvg > 0.0005 ? "up" : vsAvg < -0.0005 ? "down" : undefined}>{signed(vsAvg)}</dd>
              </div>
            </dl>
          </div>
        ) : null}
      </div>

      <div className={styles.axis} aria-hidden="true">
        <span>{dayLabel(series[0].date)}</span>
        <span>{dayLabel(series[Math.floor(series.length / 2)].date)}</span>
        <span>{dayLabel(series[series.length - 1].date)}</span>
      </div>
    </section>
  );
}
