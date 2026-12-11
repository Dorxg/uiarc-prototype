import { useMemo, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge, type BadgeTone } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { useLocale } from "@/i18n/LocaleProvider";
import { CONTESTS, CONTEST_STATUS_ORDER, contestRulesHref, type Contest, type ContestStatus } from "./contestData";
import { COPY, timingOf, type Copy, type Lang } from "./ContestPage";
import styles from "./ContestPage.module.css";

const TONE: Record<ContestStatus, BadgeTone> = { live: "info", upcoming: "warning", ended: "neutral" };

// 二级页：全部赛事（进行中 / 即将开始 / 已结束），从「查看全部赛事」进入。
export function ContestListPage() {
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const [tab, setTab] = useState<ContestStatus | "all">("live");
  const [tip, setTip] = useState("");
  const counts = useMemo(() => {
    const out: Record<ContestStatus | "all", number> = { all: CONTESTS.length, live: 0, upcoming: 0, ended: 0 };
    for (const c of CONTESTS) out[c.status] += 1;
    return out;
  }, []);

  const showTabs = CONTEST_STATUS_ORDER.filter((value) => counts[value] > 0).length > 1;
  const visible = tab === "all" || !showTabs ? CONTESTS : CONTESTS.filter((c) => c.status === tab);
  const [featured, ...rest] = visible;
  const prize = (n: number) => n.toLocaleString(lang === "zh" ? "zh-CN" : "en-US");

  function showTip(message: string) {
    setTip(message);
    window.setTimeout(() => setTip(""), 2400);
  }

  return (
    <div className={styles.listPage}>
      <section className={styles.section} aria-labelledby="contest-section-title">
        <button type="button" className={styles.recentGo} onClick={() => navigate("/contest")}>
          ← {copy.backSeason}
        </button>

        <div className={styles.sectionHead}>
          <div className={styles.sectionTitles}>
            <h2 id="contest-section-title" className={styles.sectionTitle}>
              {copy.sectionTitle}
            </h2>
            <p className={styles.sectionBody}>{copy.sectionBody}</p>
          </div>
          {showTabs ? (
            <div className={styles.tabs} role="tablist" aria-label={copy.sectionTitle}>
              {(["all", ...CONTEST_STATUS_ORDER] as const)
                .filter((value) => value === "all" || counts[value] > 0)
                .map((value) => {
                  const label = value === "all" ? copy.tabAll : copy.tabs[value];
                  return (
                    <button
                      key={value}
                      type="button"
                      role="tab"
                      aria-selected={tab === value}
                      className={`${styles.tab}${tab === value ? ` ${styles.tabActive}` : ""}`}
                      onClick={() => setTab(value)}
                    >
                      {label}
                      <span className={styles.tabCount}>{counts[value]}</span>
                    </button>
                  );
                })}
            </div>
          ) : null}
        </div>

        {!featured ? (
          <p className={styles.empty}>{copy.empty}</p>
        ) : (
          <div className={`${styles.stageGrid}${rest.length <= 1 ? ` ${styles.stageFew}` : ""}`}>
            <FeatureCard
              contest={featured}
              copy={copy}
              lang={lang}
              prize={prize}
              onEnter={() => showTip(copy.tip(featured.name[lang]))}
              onRules={() => navigate(contestRulesHref(featured.id))}
              onView={() => showTip(copy.tipView(featured.name[lang]))}
            />
            {rest.length ? (
              <div className={styles.sideList} aria-label={copy.others}>
                {rest.map((contest) =>
                  rest.length === 1 ? (
                    <FeatureCard
                      key={contest.id}
                      contest={contest}
                      copy={copy}
                      lang={lang}
                      prize={prize}
                      onEnter={() => showTip(copy.tip(contest.name[lang]))}
                      onRules={() => navigate(contestRulesHref(contest.id))}
                      onView={() => showTip(copy.tipView(contest.name[lang]))}
                    />
                  ) : (
                    <SideCard
                      key={contest.id}
                      contest={contest}
                      copy={copy}
                      lang={lang}
                      prize={prize}
                      onEnter={() => showTip(copy.tip(contest.name[lang]))}
                      onRules={() => navigate(contestRulesHref(contest.id))}
                      onView={() => showTip(copy.tipView(contest.name[lang]))}
                    />
                  ),
                )}
              </div>
            ) : null}
          </div>
        )}
      </section>

      {tip ? (
        <div className={styles.tip} role="status">
          {tip}
        </div>
      ) : null}
    </div>
  );
}

function StatusChip({ contest, copy }: { contest: Contest; copy: Copy }) {
  return (
    <Badge tone={TONE[contest.status]} size="sm" pill className={styles.chip}>
      {copy.statusLabel[contest.status]}
    </Badge>
  );
}

function FeatureCard({
  contest,
  copy,
  lang,
  prize,
  onEnter,
  onRules,
  onView,
}: {
  contest: Contest;
  copy: Copy;
  lang: Lang;
  prize: (n: number) => string;
  onEnter: () => void;
  onRules: () => void;
  onView: () => void;
}) {
  const ended = contest.status === "ended";
  const upcoming = contest.status === "upcoming";
  return (
    <article className={styles.feature}>
      <div className={styles.featureArt} style={{ "--h": contest.hue } as CSSProperties} aria-hidden="true">
        <div className={styles.featureArtTop}>
          <StatusChip contest={contest} copy={copy} />
        </div>
        <div className={styles.featurePrize}>
          <span className={styles.featurePrizeLabel}>{copy.prizePool}</span>
          <span className={styles.featurePrizeValue}>{prize(contest.prize)}</span>
          <span className={styles.featurePrizeUnit}>{copy.prizeUnit}</span>
        </div>
      </div>
      <div className={styles.featureBody}>
        <div className={styles.featureCopy}>
          <h3 className={styles.featureTitle}>
            <Link to={contestRulesHref(contest.id)}>{contest.name[lang]}</Link>
          </h3>
          <p className={styles.featureBrief}>{contest.brief[lang]}</p>
        </div>
        <p className={styles.featureMeta}>
          {timingOf(contest, copy, lang)} ·{" "}
          {contest.entries > 0
            ? copy.entries(contest.entries)
            : contest.openEnded
              ? copy.openRecruit
              : copy.noEntries}
        </p>
        <div className={styles.featureActions}>
          {ended ? (
            <Button size="sm" onClick={onView}>
              {copy.view}
            </Button>
          ) : (
            <>
              <Button size="sm" onClick={upcoming ? onRules : onEnter}>
                {upcoming ? copy.rules : copy.join}
              </Button>
              {upcoming ? null : (
                <Button size="sm" variant="ghost" onClick={onRules}>
                  {copy.rules}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}

function SideCard({
  contest,
  copy,
  lang,
  prize,
  onEnter,
  onRules,
  onView,
}: {
  contest: Contest;
  copy: Copy;
  lang: Lang;
  prize: (n: number) => string;
  onEnter: () => void;
  onRules: () => void;
  onView: () => void;
}) {
  const ended = contest.status === "ended";
  const upcoming = contest.status === "upcoming";
  return (
    <article className={styles.side}>
      <div className={styles.sideArt} style={{ "--h": contest.hue } as CSSProperties} aria-hidden="true">
        <div className={styles.sideArtTop}>
          <StatusChip contest={contest} copy={copy} />
        </div>
        <p className={styles.sidePrize}>
          {prize(contest.prize)} <em>{copy.prizeUnit}</em>
        </p>
      </div>
      <div className={styles.sideBody}>
        <div className={styles.sideCopy}>
          <h3 className={styles.sideTitle}>
            <Link to={contestRulesHref(contest.id)}>{contest.name[lang]}</Link>
          </h3>
          <p className={styles.sideMeta}>
            {timingOf(contest, copy, lang)} ·{" "}
            {contest.entries > 0
              ? copy.entries(contest.entries)
              : contest.openEnded
                ? copy.openRecruit
                : copy.noEntries}
          </p>
        </div>
        <Button size="sm" variant="ghost" onClick={ended ? onView : upcoming ? onRules : onEnter}>
          {ended ? copy.view : upcoming ? copy.rules : copy.join}
        </Button>
      </div>
    </article>
  );
}
