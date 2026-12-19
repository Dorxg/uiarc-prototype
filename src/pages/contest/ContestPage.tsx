import { useEffect, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLocale } from "@/i18n/LocaleProvider";
import { CONTESTS, CONTEST_POSTERS, CONTEST_STATUS_ORDER, contestRulesHref, type Contest, type ContestStatus } from "./contestData";
import styles from "./ContestPage.module.css";

export type Lang = "zh" | "en";

export const COPY = {
  zh: {
    season: "跳跃视界 × 麦芽传媒",
    seasonTag: "官方赛事季 2026",
    title: "每一份表达，都有读懂它的眼睛",
    body: "一部片子，一次被认真看见的机会。",
    prizeBanner: "赛季奖励 1,000,000+，跳跃视界赛事季",
    prizeTitle: "赛季奖励积分池",
    prizeAmount: "跳跃视界 · 官方赛事季",
    prizeSub: "1,000,000+",
    recentTitle: "近期赛事",
    recentCountLabel: "显示数量",
    recentGo: "查看全部赛事",
    seeMore: "查看更多",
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
    prizeBanner: "Prize pool 1,000,000+, Jump Vision Season",
    prizeTitle: "PRIZE POOL",
    prizeAmount: "Jump Vision Season",
    prizeSub: "1,000,000+",
    recentTitle: "Recent contests",
    recentCountLabel: "Show",
    recentGo: "All contests",
    seeMore: "See more",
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

/** Laurel sprig artwork (left, plus its mirror for the right), shown in its own colours. */
const LAUREL_LEFT = new URL("../../assets/contest/laurel-sprig.png", import.meta.url).href;
const LAUREL_RIGHT = new URL("../../assets/contest/laurel-sprig-flip.png", import.meta.url).href;

export function timingOf(contest: Contest, copy: Copy, lang: Lang = "zh") {
  if (contest.openEnded) return lang === "zh" ? "长期开放" : "Always open";
  if (contest.status === "live") return copy.daysLeft(contest.days);
  if (contest.status === "upcoming") return copy.daysUntil(contest.days);
  return copy.daysAgo(contest.days);
}

const PRIZE_TARGET = 1_000_000;

function useCountUp(target: number, durationMs = 1400) {
  const [value, setValue] = useState(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return target;
    }
    return 0;
  });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3.5);
      setValue(Math.round(target * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return value;
}

const QUARTER_GROUPS: { status: ContestStatus; quarter: string; label: { zh: string; en: string } }[] = [
  { status: "live", quarter: "2026 Q4", label: { zh: "进行中", en: "Live" } },
  { status: "upcoming", quarter: "2027 Q1", label: { zh: "即将开始", en: "Upcoming" } },
  { status: "ended", quarter: "2026 Q3", label: { zh: "已结束", en: "Ended" } },
];

export function ContestPage() {
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const [tip, setTip] = useState("");
  const [recentCount, setRecentCount] = useState<RecentCount>("all");
  const [ambientOn, setAmbientOn] = useState(true);
  const [activeLive, setActiveLive] = useState(0);
  const [orderedContests, setOrderedContests] = useState<Contest[]>(() =>
    [...CONTESTS].sort(
      (a, b) => CONTEST_STATUS_ORDER.indexOf(a.status) - CONTEST_STATUS_ORDER.indexOf(b.status)
    )
  );
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const prizeCount = useCountUp(PRIZE_TARGET);
  const visibleContests = recentCount === "all" ? orderedContests : orderedContests.slice(0, recentCount);
  const liveTop = orderedContests.filter((c) => c.status === "live").slice(0, 3);
  /** Stable DOM order; only `pos` changes so transform can spring between slots. */
  const spotlightSlots = liveTop.map((contest, index) => {
    if (liveTop.length < 3) return { contest, pos: "center" as const, index };
    let offset = index - activeLive;
    if (offset > 1) offset -= liveTop.length;
    if (offset < -1) offset += liveTop.length;
    const pos = offset === 0 ? ("center" as const) : offset < 0 ? ("left" as const) : ("right" as const);
    return { contest, pos, index };
  });
  const leadPoster = CONTEST_POSTERS[liveTop[activeLive]?.id] ?? CONTEST_POSTERS[orderedContests[0]?.id];

  function moveContest(fromId: string, toId: string) {
    if (fromId === toId) return;
    setOrderedContests((prev) => {
      const from = prev.findIndex((c) => c.id === fromId);
      const to = prev.findIndex((c) => c.id === toId);
      if (from < 0 || to < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  function showTip(message: string) {
    setTip(message);
    window.setTimeout(() => setTip(""), 2400);
  }

  return (
    <div className={styles.page}>
      <section className={styles.stage} aria-label={copy.seasonTag}>
        {leadPoster && (
          <div className={styles.posterWall} aria-hidden="true">
            <img className={styles.posterWallImg} src={leadPoster} alt="" />
          </div>
        )}
        {/* Drifting red / blue / green colour blobs. Toggleable via the ambient light switch. */}
        {ambientOn && (
          <div className={styles.aurora} aria-hidden="true">
            <span className={`${styles.blob} ${styles.blobRed}`} />
            <span className={`${styles.blob} ${styles.blobBlue}`} />
            <span className={`${styles.blob} ${styles.blobGreen}`} />
          </div>
        )}
        <div className={styles.stageInner}>
          <div className={styles.stageCopy}>
            <div
              className={styles.prizeBanner}
              aria-label={copy.prizeBanner}
              style={{ "--laurel-left": `url(${LAUREL_RIGHT})`, "--laurel-right": `url(${LAUREL_LEFT})` } as CSSProperties}
            >
              <span className={styles.prizeTitle}>{copy.prizeTitle}</span>
              <span className={styles.prizeLockup}>
                <span className={styles.wreathLeft} aria-hidden="true" />
                <span className={styles.prizeAmount}>{`${prizeCount.toLocaleString("en-US")}+`}</span>
                <span className={styles.wreathRight} aria-hidden="true" />
              </span>
              <span className={styles.prizeSub}>{copy.prizeAmount}</span>
            </div>
            <h1 className={`${styles.stageTitle}${lang === "en" ? ` ${styles.stageTitleEn}` : ""}`}>
              {lang === "zh" ? (
                <>
                  每一份表达，
                  <br className={styles.titleBreak} />
                  都有读懂它的眼睛
                </>
              ) : (
                copy.title
              )}
            </h1>
            <p className={styles.stageBody}>{copy.body}</p>
          </div>

          <div className={styles.liveSpotlightWrap}>
            <div className={styles.liveSpotlight} aria-label={copy.statusLabel.live}>
              {spotlightSlots.map(({ contest, pos, index }) => (
                <article
                  key={contest.id}
                  className={styles.liveCard}
                  data-pos={pos}
                  onClick={pos !== "center" ? () => setActiveLive(index) : undefined}
                >
                  <Link
                    to={contestRulesHref(contest.id)}
                    className={styles.liveMedia}
                    tabIndex={pos === "center" ? 0 : -1}
                    aria-hidden={pos !== "center" || undefined}
                    onClick={pos !== "center" ? (e) => e.preventDefault() : undefined}
                  >
                    <span className={styles.recentTag}>{copy.statusLabel.live}</span>
                    {CONTEST_POSTERS[contest.id] ? (
                      <img className={styles.recentPoster} src={CONTEST_POSTERS[contest.id]} alt="" />
                    ) : (
                      <span className={styles.recentPrize}>
                        <span className={styles.recentPrizeValue}>{contest.slogan[lang]}</span>
                        <span className={styles.recentPrizeLabel}>{contest.sloganSub[lang]}</span>
                      </span>
                    )}
                    <div className={styles.liveOverlay}>
                      <div className={styles.liveOverlayText}>
                        <span className={styles.liveTitle}>{contest.name[lang]}</span>
                        <p className={styles.liveBrief}>{contest.brief[lang]}</p>
                        <span className={styles.recentMeta}>
                          {timingOf(contest, copy, lang)}
                          {contest.entries > 0 ? ` · ${copy.entries(contest.entries)}` : ""}
                        </span>
                      </div>
                      {pos === "center" && (
                        <button
                          type="button"
                          className={styles.recentAction}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            showTip(copy.tip(contest.name[lang]));
                          }}
                        >
                          {copy.join}
                        </button>
                      )}
                    </div>
                  </Link>
                </article>
              ))}
            </div>
            {liveTop.length > 1 && (
              <div className={styles.liveControls}>
                <button
                  type="button"
                  className={styles.liveNavBtn}
                  aria-label={lang === "zh" ? "上一场赛事" : "Previous contest"}
                  onClick={() => setActiveLive((i) => (i + liveTop.length - 1) % liveTop.length)}
                >
                  ‹
                </button>
                <div className={styles.liveDots} role="tablist" aria-label={copy.statusLabel.live}>
                  {liveTop.map((contest, idx) => (
                    <button
                      key={contest.id}
                      type="button"
                      role="tab"
                      aria-selected={activeLive === idx}
                      aria-label={contest.name[lang]}
                      className={styles.liveDot}
                      onClick={() => setActiveLive(idx)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.liveNavBtn}
                  aria-label={lang === "zh" ? "下一场赛事" : "Next contest"}
                  onClick={() => setActiveLive((i) => (i + 1) % liveTop.length)}
                >
                  ›
                </button>
              </div>
            )}
          </div>

          <div className={styles.recent}>
            <div className={styles.recentHead}>
              <h2 className={styles.recentTitle}>{copy.recentTitle}</h2>
              <div className={styles.recentCount} role="group" aria-label={copy.recentCountLabel}>
                <button
                  type="button"
                  className={styles.recentCountBtn}
                  aria-pressed={ambientOn}
                  onClick={() => setAmbientOn((on) => !on)}
                >
                  {lang === "zh" ? (ambientOn ? "氛围灯 开" : "氛围灯 关") : ambientOn ? "Ambient On" : "Ambient Off"}
                </button>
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
            <div className={styles.timeline}>
              {QUARTER_GROUPS.map((group) => {
                const items = visibleContests.filter((c) => c.status === group.status);
                if (items.length === 0) return null;
                return (
                  <div key={group.quarter} className={styles.timelineRow} data-status={group.status}>
                    <aside className={styles.timelineRail} aria-label={group.quarter}>
                      <div className={styles.timelineSticky}>
                        <span className={styles.timelineDot} aria-hidden="true" />
                        <span className={styles.timelineQuarter}>{group.quarter}</span>
                        <span className={styles.timelineState}>{group.label[lang]}</span>
                        <Link to="/contest/all" className={styles.timelineMore}>
                          {copy.seeMore}
                        </Link>
                      </div>
                    </aside>
                    <ul className={styles.recentList}>
                      {items.map((contest) => (
                        <li
                          key={contest.id}
                          className={styles.recentItem}
                          draggable
                          data-dragging={dragId === contest.id || undefined}
                          data-drag-over={overId === contest.id && dragId !== contest.id ? "true" : undefined}
                          onDragStart={(e) => {
                            setDragId(contest.id);
                            e.dataTransfer.effectAllowed = "move";
                            e.dataTransfer.setData("text/plain", contest.id);
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "move";
                            if (overId !== contest.id) setOverId(contest.id);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const fromId = dragId ?? e.dataTransfer.getData("text/plain");
                            if (fromId) moveContest(fromId, contest.id);
                            setDragId(null);
                            setOverId(null);
                          }}
                          onDragEnd={() => {
                            setDragId(null);
                            setOverId(null);
                          }}
                        >
                          <article className={styles.recentCard}>
                            <Link
                              to={contestRulesHref(contest.id)}
                              className={styles.recentMedia}
                              style={{ "--h": contest.hue } as CSSProperties}
                              tabIndex={-1}
                              aria-hidden="true"
                              draggable={false}
                            >
                              <span className={styles.recentTag}>{copy.statusLabel[contest.status]}</span>
                              {CONTEST_POSTERS[contest.id] ? (
                                <img className={styles.recentPoster} src={CONTEST_POSTERS[contest.id]} alt="" draggable={false} />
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
                );
              })}
            </div>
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
