import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge, type BadgeTone } from "@/components/arc/badge/badge";
import { GlassTooltip, GlassTooltipContent, GlassTooltipTrigger } from "@/components/liquid-glass";
import { Button } from "@/components/arc/button/button";
import { motionTokens } from "@/components/arc/lib/motion-tokens";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  ACTIVITIES,
  ADVANCED_COURSES,
  FEATURED,
  FEATURED_MIN_PLAN,
  HERO_POSTER,
  HERO_VIDEO,
  MENTORS,
  OPEN_COURSES,
  RECENT_WATCHES,
  RECRUIT_QR,
  academyImg,
  courseHref,
  type CourseFormat,
  type FeaturedTone,
  type MasterClass,
} from "./academyData";
import { COPY, PLAN_LABEL, type Lang } from "./academyCopy";
import styles from "./AcademyPage.module.css";

type FormatFilter = "all" | CourseFormat;
type CourseTab = "featured" | "open" | "advanced";

/** Demo counts for the activity rail: 2–4 fill the row; more than 4 pages as a carousel of 4. */
const ACTIVITY_DEMO_COUNTS = [2, 3, 4, 5, 6, 7, 8] as const;
const ACTIVITY_PAGE_SIZE = 4;

// 头图已铺满内容区；滚动时视频轻微放大（--expand 0→1）。
const EXPAND_DISTANCE = 240;

function useHeroExpand(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const hero = ref.current;
    if (!hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let scroller: HTMLElement | null = hero.parentElement;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    if (!scroller) return;
    const target = scroller;

    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, target.scrollTop / EXPAND_DISTANCE));
      hero.style.setProperty("--expand", progress.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      target.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref]);
}

const BADGE_TONE: Record<FeaturedTone, BadgeTone> = { hot: "info", ticket: "neutral", new: "info" };

// 学院首页：视频头图 + 导师、活动预告、三类课程。所有课程卡片先指向同一门示例课程。
export function AcademyPage() {
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<FormatFilter>("all");
  const [tab, setTab] = useState<CourseTab>("featured");
  const heroRef = useRef<HTMLElement>(null);
  useHeroExpand(heroRef);
  const [qrOpen, setQrOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const historyRef = useRef<HTMLDivElement>(null);
  const [formatMenuOpen, setFormatMenuOpen] = useState(false);
  const formatMenuRef = useRef<HTMLDivElement>(null);
  // Close watch-history / format menu on outside press; Escape closes all overlays.
  useEffect(() => {
    if (!qrOpen && !historyOpen && !formatMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (historyOpen && !historyRef.current?.contains(target)) setHistoryOpen(false);
      if (formatMenuOpen && !formatMenuRef.current?.contains(target)) setFormatMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setQrOpen(false);
      setHistoryOpen(false);
      setFormatMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [qrOpen, historyOpen, formatMenuOpen]);

  useEffect(() => {
    if (!qrOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [qrOpen]);
  const matches = (format: CourseFormat) => filter === "all" || filter === format;
  const featured = useMemo(() => FEATURED.filter((c) => matches(c.format)), [filter]);
  const openClasses = useMemo(() => OPEN_COURSES.filter((c) => matches(c.format)), [filter]);
  const advancedClasses = useMemo(() => ADVANCED_COURSES.filter((c) => matches(c.format)), [filter]);
  const tabOptions = [
    { value: "featured", label: copy.tabs.featured },
    { value: "open", label: copy.tabs.open },
    { value: "advanced", label: copy.tabs.advanced },
  ];
  const filterOptions = [
    { value: "all", label: copy.filter.all },
    { value: "graphic", label: copy.filter.graphic },
    { value: "video", label: copy.filter.video },
  ];

  return (
    <div className={styles.page}>
      <section ref={heroRef} className={styles.hero} aria-labelledby="academy-title">
        <video
          className={styles.video}
          src={HERO_VIDEO}
          poster={HERO_POSTER}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <div className={styles.scrim} aria-hidden="true" />
        <div className={styles.heroBody}>
          <div className={styles.heroRow}>
            <div className={styles.heroIntro}>
              <h1 id="academy-title" className={styles.heroTitle}>
                {copy.heroTitle}
              </h1>
              <p className={styles.heroLead}>{copy.heroLead}</p>
            </div>

            <div className={styles.recruit}>
              <Button
                size="sm"
                variant="primary"
                aria-expanded={qrOpen}
                aria-controls="academy-recruit-qr"
                aria-haspopup="dialog"
                onClick={() => setQrOpen((open) => !open)}
              >
                <UseAnimIcon name="identity-users" size={14} hoverPlay={false} aria-hidden="true" />
                {copy.recruit}
              </Button>
            </div>
          </div>

          <div role="region" aria-label={copy.mentorsTitle} className={styles.mentors}>
            <MentorMarquee fans={copy.fans} />
          </div>
        </div>
      </section>

      <section aria-labelledby="academy-activities">
        <ActivityRail
          heading={copy.activitiesTitle}
          prev={copy.activitiesPrev}
          next={copy.activitiesNext}
          demoLabel={copy.activitiesDemo}
          pageLabel={copy.activitiesPage}
          verbs={copy.activityVerb}
          reserve={copy.activityReserve}
        />
      </section>

      <section aria-labelledby="academy-courses">
        <div className={styles.sectionHead}>
          <h2 id="academy-courses" className={styles.sectionTitle}>
            <UseAnimIcon name="playback-video" size={20} hoverPlay={false} aria-hidden="true" />
            {copy.coursesTitle}
          </h2>
          <div ref={historyRef} className={styles.history} data-open={historyOpen}>
            <button
              type="button"
              className={styles.historyTrigger}
              aria-expanded={historyOpen}
              aria-controls="academy-history-panel"
              onClick={() => setHistoryOpen((open) => !open)}
            >
              <UseAnimIcon name="schedule-clock" size={14} hoverPlay={false} aria-hidden="true" />
              {copy.historyTitle}
              <UseAnimIcon name="arrows-chevron-right" size={14} hoverPlay={false} aria-hidden="true" />
            </button>
            <div
              id="academy-history-panel"
              role="dialog"
              aria-label={copy.historyTitle}
              className={styles.historyPanel}
            >
              <ul className={styles.historyList}>
                {RECENT_WATCHES.map((item) => {
                  const pct = Math.round(item.progress * 100);
                  return (
                    <li key={item.href}>
                      <Link
                        to={item.href}
                        className={styles.historyRow}
                        onClick={() => setHistoryOpen(false)}
                      >
                        <span className={styles.historyThumb}>
                          <img src={academyImg(item.cover)} alt="" loading="lazy" />
                          <span
                            className={styles.historyMeter}
                            role="progressbar"
                            aria-label={copy.historyProgress(pct)}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={pct}
                          >
                            <span className={styles.historyFill} style={{ width: `${pct}%` }} />
                          </span>
                        </span>
                        <span className={styles.historyBody}>
                          <span className={styles.historyName}>{item.title}</span>
                          <span className={styles.historyMeta}>
                            <span className={styles.historyMentor}>{item.mentor}</span>
                            <span className={styles.historyPct}>{copy.historyProgress(pct)}</span>
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        <div className={styles.tabsRow}>
          <div className={styles.courseTabs} role="tablist" aria-label={copy.tabs.featured}>
            {tabOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={tab === option.value}
                className={styles.courseTab}
                onClick={() => setTab(option.value as CourseTab)}
              >
                {option.label}
                {tab === option.value ? (
                  <motion.span
                    className={styles.courseTabIndicator}
                    layoutId={reducedMotion ? undefined : "academy-course-tab"}
                    transition={reducedMotion ? { duration: 0 } : motionTokens.spring.snappy}
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            ))}
          </div>
          <SegmentedControl
            className={styles.formatSegments}
            label={copy.filter.label}
            options={filterOptions}
            value={filter}
            onValueChange={(next) => setFilter(next as FormatFilter)}
          />
          <div className={styles.formatMenuWrap} ref={formatMenuRef}>
            <button
              type="button"
              className={styles.formatTrigger}
              aria-expanded={formatMenuOpen}
              aria-haspopup="listbox"
              aria-label={copy.filter.label}
              onClick={() => setFormatMenuOpen((open) => !open)}
            >
              {filterOptions.find((option) => option.value === filter)?.label ?? copy.filter.all}
              <UseAnimIcon name="arrows-chevron-down" size={14} hoverPlay={false} aria-hidden="true" />
            </button>
            {formatMenuOpen ? (
              <ul className={styles.formatMenu} role="listbox" aria-label={copy.filter.label}>
                {filterOptions.map((option) => (
                  <li key={option.value} role="none">
                    <button
                      type="button"
                      role="option"
                      className={styles.formatOption}
                      aria-selected={filter === option.value}
                      onClick={() => {
                        setFilter(option.value as FormatFilter);
                        setFormatMenuOpen(false);
                      }}
                    >
                      {option.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${tab}-${filter}`}
            className={styles.panel}
            aria-live="polite"
            initial={reducedMotion ? false : { opacity: 0, y: 10, filter: `blur(${motionTokens.blur.subtle}px)` }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6, filter: `blur(${motionTokens.blur.subtle}px)` }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: motionTokens.duration.standard, ease: motionTokens.ease.standard }
            }
          >
            {tab === "featured" ? (
              <>
                {featured.length === 0 ? <p className={styles.empty}>{copy.filter.empty}</p> : null}
                <ul className={styles.featured}>
                  {featured.map((course) => {
                    const featuredIndex = FEATURED.indexOf(course);
                    const href = courseHref("featured", featuredIndex);
                    const minPlan = FEATURED_MIN_PLAN[featuredIndex] ?? "basic";
                    const planLabel = PLAN_LABEL[lang][minPlan];
                    return (
                      <li key={course.title} className={styles.featuredItem}>
                        <Link to={href} className={styles.featuredCover} tabIndex={-1} aria-hidden="true">
                          <img src={academyImg(course.cover)} alt="" loading="lazy" />
                          <Badge className={styles.coverBadge} tone={BADGE_TONE[course.tone]} pill>
                            {lang === "zh" ? course.badge : course.badgeEn}
                          </Badge>
                        </Link>
                        <div className={styles.featuredBody}>
                          <h3 className={styles.featuredTitle}>
                            <Badge className={styles.titleBadge} tone={BADGE_TONE[course.tone]} size="sm" pill>
                              {lang === "zh" ? course.badge : course.badgeEn}
                            </Badge>
                            <Link to={href}>{course.title}</Link>
                          </h3>
                          <p className={styles.featuredDesc}>{course.desc}</p>
                          <ul className={styles.features}>
                            {course.features.map((feature) => (
                              <li key={feature}>{feature}</li>
                            ))}
                          </ul>
                          <div className={styles.featuredFoot}>
                            <div className={styles.featuredMeta}>
                              <Avatar name={course.author} size="sm" />
                              <span className={styles.featuredMetaText}>
                                <span className={styles.featuredAuthorName}>{course.author}</span>
                                <span className={styles.learners}>
                                  <UseAnimIcon name="identity-users" size={14} hoverPlay={false} aria-hidden="true" />
                                  {copy.learners(course.learners)}
                                </span>
                              </span>
                            </div>
                            <Button
                              className={styles.featuredEnroll}
                              variant="secondary"
                              size="md"
                              onClick={() => navigate("/vip")}
                            >
                              {copy.enrollMemberPlan(planLabel)}
                            </Button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : tab === "open" ? (
              <ClassGrid group="open" items={openClasses} learners={copy.learners} empty={copy.filter.empty} />
            ) : (
              <ClassGrid group="advanced" items={advancedClasses} learners={copy.learners} empty={copy.filter.empty} />
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      {qrOpen
        ? createPortal(
            <div
              className={styles.qrScrim}
              role="presentation"
              onClick={() => setQrOpen(false)}
            >
              <div
                id="academy-recruit-qr"
                role="dialog"
                aria-modal="true"
                aria-label={copy.recruit}
                className={styles.qrModal}
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  className={styles.qrClose}
                  aria-label={lang === "zh" ? "关闭" : "Close"}
                  onClick={() => setQrOpen(false)}
                >
                  <UseAnimIcon name="indicators-circle-x" size={18} aria-hidden="true" />
                </button>
                <img src={RECRUIT_QR} alt={copy.recruitQrAlt} width={180} height={180} />
                <p>
                  {copy.recruitQrLine1}
                  <br />
                  {copy.recruitQrLine2}
                </p>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

function ClassGrid({
  group,
  items,
  learners,
  empty,
}: {
  group: "open" | "advanced";
  items: MasterClass[];
  learners: (n: number) => string;
  empty: string;
}) {
  if (items.length === 0) return <p className={styles.empty}>{empty}</p>;
  const source = group === "open" ? OPEN_COURSES : ADVANCED_COURSES;
  return (
    <ul className={styles.classGrid}>
      {items.map((item) => (
        <li key={item.title}>
          <Link to={courseHref(group, source.indexOf(item))} className={styles.classCard}>
            <span className={styles.classCover}>
              <img src={academyImg(item.cover)} alt="" loading="lazy" />
            </span>
            <span className={styles.classTitle}>{item.title}</span>
            <span className={styles.classMeta}>
              <Avatar name={item.mentor} src={academyImg(item.avatar)} size="sm" />
              <span className={styles.classMentor}>{item.mentor}</span>
              <span className={styles.classLearners}>{learners(item.learners)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Auto-scrolls when the mentor row overflows. Duplicates the list for a seamless loop; pauses on hover / focus.
// Hovering or focusing a pill shows the mentor's bio in a liquid-glass tooltip.
function MentorMarquee({ fans }: { fans: (wan: number) => string }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [marquee, setMarquee] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const measure = () => {
      // Only the first half of the track is real content when marquee is on (list is duplicated).
      const itemCount = MENTORS.length;
      const items = track.querySelectorAll<HTMLElement>(`.${styles.mentorItem}`);
      let contentWidth = 0;
      for (let i = 0; i < itemCount && i < items.length; i += 1) {
        contentWidth += items[i].offsetWidth;
      }
      const gap = Number.parseFloat(getComputedStyle(track).gap) || 0;
      contentWidth += gap * Math.max(0, itemCount - 1);
      const overflowing = contentWidth > viewport.clientWidth + 1;
      setMarquee(overflowing);
      if (overflowing) {
        // ~36px per second keeps the row readable.
        track.style.setProperty("--mentor-marquee-duration", `${Math.max(18, contentWidth / 36)}s`);
      } else {
        track.style.removeProperty("--mentor-marquee-duration");
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  const renderItems = (suffix: string, interactive: boolean) =>
    MENTORS.map((mentor) => (
      <li key={`${suffix}-${mentor.name}`} className={styles.mentorItem} aria-hidden={interactive ? undefined : true}>
        <GlassTooltip>
          <GlassTooltipTrigger className={styles.mentor} tabIndex={interactive ? undefined : -1}>
            <Avatar name={mentor.name} src={academyImg(mentor.avatar)} size="md" />
            <span className={styles.mentorText}>
              <span className={styles.mentorName}>{mentor.name}</span>
              <span className={styles.mentorFans}>{fans(mentor.fansWan)}</span>
            </span>
          </GlassTooltipTrigger>
          <GlassTooltipContent>
            <span className={styles.mentorTipName}>{mentor.name}</span>
            {mentor.bio}
          </GlassTooltipContent>
        </GlassTooltip>
      </li>
    ));

  return (
    <div ref={viewportRef} className={styles.mentorViewport}>
      <ul
        ref={trackRef}
        className={styles.mentorList}
        data-marquee={marquee || undefined}
      >
        {renderItems("a", true)}
        {marquee ? renderItems("b", false) : null}
      </ul>
    </div>
  );
}

function ActivityRail({
  heading,
  prev,
  next,
  demoLabel,
  pageLabel,
  verbs,
  reserve,
}: {
  heading: string;
  prev: string;
  next: string;
  demoLabel: string;
  pageLabel: (current: number, total: number) => string;
  verbs: Record<"live" | "start" | "camp", string>;
  reserve: string;
}) {
  const navigate = useNavigate();
  const rail = useRef<HTMLUListElement>(null);
  const [demoCount, setDemoCount] = useState(4);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [pageIndex, setPageIndex] = useState(0);

  const items = useMemo(() => ACTIVITIES.slice(0, Math.max(2, Math.min(demoCount, ACTIVITIES.length))), [demoCount]);
  const carousel = items.length > ACTIVITY_PAGE_SIZE;
  const slots = carousel ? ACTIVITY_PAGE_SIZE : Math.max(2, items.length);
  const pageCount = carousel ? Math.ceil(items.length / ACTIVITY_PAGE_SIZE) : 1;

  const measure = useCallback(() => {
    const node = rail.current;
    if (!node) return;
    const max = Math.max(0, node.scrollWidth - node.clientWidth);
    const nextEdge = { start: node.scrollLeft <= 1, end: node.scrollLeft >= max - 1 };
    setEdge((current) => (current.start === nextEdge.start && current.end === nextEdge.end ? current : nextEdge));
    if (max > 0) {
      const nextPage = Math.min(pageCount - 1, Math.max(0, Math.round(node.scrollLeft / node.clientWidth)));
      setPageIndex((current) => (current === nextPage ? current : nextPage));
    } else {
      setPageIndex(0);
    }
  }, [pageCount]);

  useEffect(() => {
    const node = rail.current;
    if (!node) return;
    node.scrollLeft = 0;
    setPageIndex(0);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [measure, items.length]);

  const page = (direction: 1 | -1) => {
    const node = rail.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({ left: direction * node.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };

  const goToPage = (index: number) => {
    const node = rail.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({ left: index * node.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <>
      <div className={`${styles.sectionHead} ${styles.activitiesHead}`}>
        <h2 id="academy-activities" className={styles.sectionTitle}>
          <UseAnimIcon name="schedule-calendar" size={20} hoverPlay={false} aria-hidden="true" />
          {heading}
        </h2>
        <SegmentedControl
          label={demoLabel}
          className={styles.activitiesDemo}
          options={ACTIVITY_DEMO_COUNTS.map((count) => ({ value: String(count), label: String(count) }))}
          value={String(demoCount)}
          onValueChange={(next) => setDemoCount(Number(next))}
        />
        <div className={styles.activitiesControls}>
          {carousel || !(edge.start && edge.end) ? (
            <>
              {carousel ? (
                <div className={styles.pageIndicator} aria-label={pageLabel(pageIndex + 1, pageCount)}>
                  {Array.from({ length: pageCount }, (_, index) => (
                    <button
                      key={index}
                      type="button"
                      className={styles.pageDot}
                      data-active={index === pageIndex}
                      aria-label={pageLabel(index + 1, pageCount)}
                      aria-current={index === pageIndex ? "true" : undefined}
                      onClick={() => goToPage(index)}
                    />
                  ))}
                </div>
              ) : null}
              <div className={styles.pager}>
                <Button variant="secondary" size="sm" className={styles.pagerButton} aria-label={prev} disabled={edge.start} onClick={() => page(-1)}>
                  <UseAnimIcon name="arrows-chevron-left" size={16} hoverPlay={false} aria-hidden="true" />
                </Button>
                <Button variant="secondary" size="sm" className={styles.pagerButton} aria-label={next} disabled={edge.end} onClick={() => page(1)}>
                  <UseAnimIcon name="arrows-chevron-right" size={16} hoverPlay={false} aria-hidden="true" />
                </Button>
              </div>
            </>
          ) : null}
        </div>
      </div>
      <ul
        ref={rail}
        className={styles.rail}
        onScroll={measure}
        style={{ "--rail-count": slots } as CSSProperties}
      >
        {items.map((activity, index) => (
          <li key={activity.title} className={styles.railItem}>
            <Link to={courseHref("activity", index)} className={styles.activity}>
              <span className={styles.activityCover}>
                <img src={academyImg(activity.cover)} alt="" loading="lazy" />
              </span>
              <span className={styles.activityBody}>
                <span className={styles.activityTitle}>
                  {activity.badge ? (
                    <Badge className={styles.titleBadge} tone="info" size="sm" pill>
                      {activity.badge}
                    </Badge>
                  ) : null}
                  {activity.title}
                </span>
                <span className={styles.activityDate}>
                  <UseAnimIcon name="schedule-calendar" size={13} hoverPlay={false} aria-hidden="true" />
                  {activity.date} {verbs[activity.verb]}
                </span>
              </span>
            </Link>
            {/* 按钮与卡片链接并列，避免 a 里嵌套 button；悬停或键盘聚焦卡片时显示在封面底部。 */}
            <div className={styles.reserveLayer}>
              <Button
                className={styles.reserve}
                variant="primary"
                size="sm"
                onClick={() => navigate(courseHref("activity", index))}
              >
                {reserve}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
