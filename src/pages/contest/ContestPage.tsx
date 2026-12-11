import { useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import EdgeBlur from "@/ApexUI-Kit/EdgeBlur/EdgeBlur";
import { GlassLayer, type GlassOptics } from "@/components/liquid-glass";
import { useLocale } from "@/i18n/LocaleProvider";
import { CONTESTS, CONTEST_POSTERS, contestRulesHref, type Contest, type ContestStatus } from "./contestData";
import styles from "./ContestPage.module.css";

export type Lang = "zh" | "en";

export const COPY = {
  zh: {
    season: "跳跃视界 × 麦芽传媒",
    seasonTag: "官方赛事季 2026",
    title: "每一份表达，都有读懂它的眼睛",
    body: "一部片子，一次被认真看见的机会。",
    prizeBanner: "跳跃视界赛事季，百万积分+",
    prizeAmount: "跳跃视界赛事季",
    prizeSub: "百万积分+",
    recentTitle: "近期赛事",
    recentCountLabel: "显示数量",
    recentGo: "查看全部赛事",
    backSeason: "返回赛事季",
    sectionTitle: "赛事",
    sectionBody: "进行中、即将开始与已结束的官方赛事",
    tabs: { live: "进行中", upcoming: "即将开始", ended: "已结束" } as Record<ContestStatus, string>,
    tabAll: "全部",
    statusLabel: { live: "进行中", upcoming: "即将开始", ended: "已结束" } as Record<ContestStatus, string>,
    prizePool: "奖金池",
    prizeUnit: "积分",
    join: "立即参赛",
    rules: "查看规则",
    view: "查看作品",
    daysLeft: (n: number) => `剩余 ${n} 天`,
    daysUntil: (n: number) => `${n} 天后开始`,
    daysAgo: (n: number) => `已结束 ${n} 天`,
    entries: (n: number) => `${n.toLocaleString("zh-CN")} 件作品`,
    noEntries: "尚未开放投稿",
    openRecruit: "持续招募中",
    featured: "主推赛事",
    others: "更多赛事",
    empty: "这个分类下暂时没有赛事",
    tip: (name: string) => `已报名「${name}」（原型）`,
    tipNotStarted: (name: string) => `「${name}」尚未开始，敬请期待（原型）`,
    backList: "返回全部赛事",
    rulesTitle: "活动规则",
    rulesNotFound: "没有找到这个赛事的规则",
    rulesTabOverview: "概览",
    rulesTabRules: "规则",
    rulesBrief: "创作简报",
    rulesEssentials: "核心信息",
    rulesRead: "阅读规则",
    rulesStatusLive: "进行中",
    rulesStatusUpcoming: "即将开始",
    rulesStatusEnded: "已结束",
    tipView: (name: string) => `打开「${name}」作品列表（原型）`,
  },
  en: {
    season: "Vistap × Maiya Media",
    seasonTag: "Official Contest Season 2026",
    title: "Every expression finds eyes that understand it",
    body: "One film. One real chance to be noticed.",
    prizeBanner: "Jump Vision Season, a million points to share",
    prizeAmount: "Jump Vision Season",
    prizeSub: "1,000,000 POINTS TO SHARE",
    recentTitle: "Recent contests",
    recentCountLabel: "Show",
    recentGo: "All contests",
    backSeason: "Back to season",
    sectionTitle: "Contests",
    sectionBody: "Live, upcoming and finished official contests",
    tabs: { live: "Live", upcoming: "Upcoming", ended: "Ended" } as Record<ContestStatus, string>,
    tabAll: "All",
    statusLabel: { live: "Live", upcoming: "Upcoming", ended: "Ended" } as Record<ContestStatus, string>,
    prizePool: "Prize pool",
    prizeUnit: "pts",
    join: "Join now",
    rules: "View rules",
    view: "View entries",
    daysLeft: (n: number) => `${n} days left`,
    daysUntil: (n: number) => `Starts in ${n} days`,
    daysAgo: (n: number) => `Ended ${n} days ago`,
    entries: (n: number) => `${n.toLocaleString("en-US")} entries`,
    noEntries: "Not open for entries yet",
    openRecruit: "Open recruitment",
    featured: "Featured",
    others: "More contests",
    empty: "No contests in this group yet",
    tip: (name: string) => `Registered for “${name}” (prototype)`,
    tipNotStarted: (name: string) => `“${name}” has not started yet (prototype)`,
    backList: "Back to all contests",
    rulesTitle: "Contest rules",
    rulesNotFound: "Rules for this contest were not found",
    rulesTabOverview: "Overview",
    rulesTabRules: "Rules",
    rulesBrief: "Brief",
    rulesEssentials: "Essentials",
    rulesRead: "Read the rules",
    rulesStatusLive: "Live",
    rulesStatusUpcoming: "Upcoming",
    rulesStatusEnded: "Ended",
    tipView: (name: string) => `Opening entries for “${name}” (prototype)`,
  },
};

export type Copy = (typeof COPY)["zh"];

/** How many recent contests to show: a multiple of the 3-column grid, or all of them. */
const RECENT_COUNTS = [3, 6, 9, "all"] as const;
type RecentCount = (typeof RECENT_COUNTS)[number];

/** Laurel wreath as SVG (vectorized from the supplied artwork). Used as a mask: each leaf branch is a liquid-glass piece. */
const LAUREL_WREATH = new URL("../../assets/contest/laurel-wreath.svg", import.meta.url).href;

/** Glass for the laurel leaves: a cool silver tint, a soft white rim and a bend of what lies behind them. */
const LAUREL_GLASS: GlassOptics = {
  tintColor: "rgb(226 232 242)",
  borderColor: "#ffffff",
  borderAlpha: 0.95,
  borderWidth: 1.2,
  bendMode: "radial",
  bendDepth: 1.2,
  bendCurve: 3,
  dispersion: 0.4,
  light: 2,
  rim: 1.5,
  fresnel: 1.5,
  reflection: 1.5,
  shadow: 0,
};

export function timingOf(contest: Contest, copy: Copy, lang: Lang = "zh") {
  if (contest.openEnded) return lang === "zh" ? "长期开放" : "Always open";
  if (contest.status === "live") return copy.daysLeft(contest.days);
  if (contest.status === "upcoming") return copy.daysUntil(contest.days);
  return copy.daysAgo(contest.days);
}

export function ContestPage() {
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const [tip, setTip] = useState("");
  const [recentCount, setRecentCount] = useState<RecentCount>("all");
  const visibleContests = recentCount === "all" ? CONTESTS : CONTESTS.slice(0, recentCount);

  function showTip(message: string) {
    setTip(message);
    window.setTimeout(() => setTip(""), 2400);
  }

  return (
    <div className={styles.page}>
      {/* Content melts under the app's top bar when the page scrolls. */}
      <div className={styles.edgeBlur}>
        <EdgeBlur edge="top" size={72} blur={14} />
      </div>
      <section className={styles.stage} aria-label={copy.seasonTag}>
        {/* Drifting red / blue / green colour blobs. The prize glass refracts them, so they are what makes it read as glass. */}
        <div className={styles.aurora} aria-hidden="true">
          <span className={`${styles.blob} ${styles.blobRed}`} />
          <span className={`${styles.blob} ${styles.blobBlue}`} />
          <span className={`${styles.blob} ${styles.blobGreen}`} />
        </div>
        <div className={styles.stageInner}>
          <div className={styles.stageCopy}>
            <div
              className={styles.prizeBanner}
              aria-label={copy.prizeBanner}
              style={{ "--laurel": `url(${LAUREL_WREATH})` } as CSSProperties}
            >
              <span className={styles.prizeLockup}>
                <span className={`${styles.wreath} ${styles.wreathLeft}`} data-glass-host="" aria-hidden="true">
                  <GlassLayer material="clear" tint={0.3} swell={false} pull={false} optics={LAUREL_GLASS} />
                  <span className={styles.wreathSheen} />
                </span>
                <span className={styles.prizeCopy}>
                  <span className={styles.prizeAmount}>{copy.prizeSub}</span>
                  <span className={styles.prizeSub}>{copy.prizeAmount}</span>
                </span>
                <span className={`${styles.wreath} ${styles.wreathRight}`} data-glass-host="" aria-hidden="true">
                  <GlassLayer material="clear" tint={0.3} swell={false} pull={false} optics={LAUREL_GLASS} />
                  <span className={styles.wreathSheen} />
                </span>
              </span>
            </div>
            <h1 className={`${styles.stageTitle}${lang === "en" ? ` ${styles.stageTitleEn}` : ""}`}>
              {lang === "zh" ? (
                <>
                  每一份表达，
                  <br />
                  都有读懂它的眼睛
                </>
              ) : (
                copy.title
              )}
            </h1>
            <p className={styles.stageBody}>{copy.body}</p>
          </div>

          <div className={styles.recent}>
            <div className={styles.recentHead}>
              <h2 className={styles.recentTitle}>{copy.recentTitle}</h2>
              <div className={styles.recentCount} role="group" aria-label={copy.recentCountLabel}>
                {RECENT_COUNTS.map((option) => (
                  <button
                    key={String(option)}
                    type="button"
                    className={styles.recentCountBtn}
                    aria-pressed={recentCount === option}
                    onClick={() => setRecentCount(option)}
                  >
                    {option === "all" ? copy.tabAll : option}
                  </button>
                ))}
              </div>
            </div>
            <ul className={styles.recentList}>
              {visibleContests.map((contest) => (
                <li key={contest.id}>
                  <article className={styles.recentCard}>
                    <Link
                      to={contestRulesHref(contest.id)}
                      className={styles.recentMedia}
                      style={{ "--h": contest.hue } as CSSProperties}
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <span className={styles.recentTag}>{copy.statusLabel[contest.status]}</span>
                      {CONTEST_POSTERS[contest.id] ? (
                        <img className={styles.recentPoster} src={CONTEST_POSTERS[contest.id]} alt="" />
                      ) : (
                        <span className={styles.recentPrize}>
                          <span className={styles.recentPrizeValue}>{contest.slogan[lang]}</span>
                          <span className={styles.recentPrizeLabel}>{contest.sloganSub[lang]}</span>
                        </span>
                      )}
                    </Link>
                    <div className={styles.recentFoot}>
                      <div className={styles.recentInfo}>
                        <Link to={contestRulesHref(contest.id)} className={styles.recentName}>
                          {contest.name[lang]}
                        </Link>
                        <span className={styles.recentMeta}>
                          {timingOf(contest, copy, lang)} ·{" "}
                          {contest.entries > 0
                            ? copy.entries(contest.entries)
                            : contest.openEnded
                              ? copy.openRecruit
                              : copy.noEntries}
                        </span>
                      </div>
                      {/* Plain button, not the glass Button: every glass control repaints its backdrop on each scroll frame. */}
                      <button
                        type="button"
                        className={styles.recentAction}
                        onClick={() =>
                          contest.status === "upcoming"
                            ? navigate(contestRulesHref(contest.id))
                            : showTip(
                                contest.status === "ended"
                                  ? copy.tipView(contest.name[lang])
                                  : copy.tip(contest.name[lang]),
                              )
                        }
                      >
                        {contest.status === "ended" ? copy.view : contest.status === "upcoming" ? copy.rules : copy.join}
                      </button>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {tip ? (
        <div className={styles.tip} role="status">
          {tip}
        </div>
      ) : null}
    </div>
  );
}
