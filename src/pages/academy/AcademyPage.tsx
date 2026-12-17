import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge, type BadgeTone } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { motionTokens } from "@/components/arc/lib/motion-tokens";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  CATALOG,
  COURSE_LEVELS,
  FEATURED,
  HOT_COURSES,
  HERO_POSTER,
  HERO_LAUREL,
  HERO_VIDEO,
  MENTORS,
  RECENT_WATCHES,
  RECRUIT_QR,
  academyImg,
  catalogCourseHref,
  courseHref,
  type CatalogCourse,
  type CourseCategory,
  type CourseLevel,
  type FeaturedTone,
} from "./academyData";
import { COPY, type Lang } from "./academyCopy";
import styles from "./AcademyPage.module.css";

const CATEGORY_ORDER: CourseCategory[] = ["short", "drama", "elite"];
const BADGE_TONE: Record<FeaturedTone, BadgeTone> = { hot: "info", ticket: "neutral", new: "info" };

function topicLines(topic: string): string[] {
  const parts = topic.split(/[，,]/).map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 2) return [parts[0], parts.slice(1).join("，")];
  return [topic];
}

/** 学院首页：Contest 式 bleed（hero 全宽）+ 1200 栏（热门/导师/目录）. */
export function AcademyPage() {
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const [qrOpen, setQrOpen] = useState(false);
  const [category, setCategory] = useState<CourseCategory>("short");
  const [level, setLevel] = useState<CourseLevel>("qihang");
  const [formatFilter, setFormatFilter] = useState<"all" | "video" | "article">("all");
  const [formatOpen, setFormatOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);
  const heroRowRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  /* Pause hero video whenever it scrolls out of view so scrolling below stays 60fps. */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  /* Same stepless expand as JumpTvFeed (creation module) — do not change JumpTvFeed. */
  useEffect(() => {
    const node = columnRef.current;
    const duoQuery =
      "(hover: none) and (pointer: coarse) and (min-width: 940px) and (max-width: 970px) and (max-height: 720px)";
    const duo = typeof window !== "undefined" ? window.matchMedia(duoQuery) : null;

    const clearBleed = () => {
      for (const el of [node, heroRowRef.current]) {
        el?.style.setProperty("--bleed-grow", "0px");
        el?.style.setProperty("--bleed-shift", "0px");
      }
    };

    if (!node || reducedMotion || duo?.matches) {
      clearBleed();
      return;
    }

    const scrollRoot = (() => {
      let el: HTMLElement | null = node.parentElement;
      while (el) {
        const { overflowY } = getComputedStyle(el);
        if (/(auto|scroll|overlay)/.test(overflowY) && el.scrollHeight > el.clientHeight + 1) {
          return el;
        }
        el = el.parentElement;
      }
      return null;
    })();

    let frame = 0;
    const sync = () => {
      frame = 0;
      if (duo?.matches) {
        clearBleed();
        return;
      }
      const rect = node.getBoundingClientRect();
      const rootRect = scrollRoot?.getBoundingClientRect();
      const viewTop = rootRect?.top ?? 0;
      const viewH = (rootRect?.height ?? window.innerHeight) || 1;
      /* Stay flush with the page column by default. Only expand after the
         column has scrolled past mid-viewport, finishing near the sticky top. */
      const start = viewTop + viewH * 0.48;
      const end = viewTop + Math.min(96, viewH * 0.1);
      const progress = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, start - end)));

      /* Bleed toward the main pane edges (not window), leaving a slim gutter. */
      const page = node.closest("[data-academy-column]") as HTMLElement | null;
      const pageRect = page?.getBoundingClientRect();
      const padL = page ? parseFloat(getComputedStyle(page).paddingLeft) || 0 : 0;
      const contentLeft = (pageRect?.left ?? rect.left) + padL;
      const paneLeft = rootRect?.left ?? 0;
      const gutter = 28;
      const room = Math.max(0, contentLeft - paneLeft - gutter);

      for (const el of [node, heroRowRef.current]) {
        el?.style.setProperty("--bleed-grow", `${room * 2 * progress}px`);
        el?.style.setProperty("--bleed-shift", `${-room * progress}px`);
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(sync);
    };

    const onDuoChange = () => {
      if (duo?.matches) clearBleed();
      else sync();
    };

    sync();
    scrollRoot?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    duo?.addEventListener("change", onDuoChange);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      scrollRoot?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      duo?.removeEventListener("change", onDuoChange);
      clearBleed();
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!qrOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQrOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [qrOpen]);

  const catalogItems = useMemo(() => {
    if (category === "elite") return [] as CatalogCourse[];
    const list = CATALOG.filter((course) => course.category === category && course.level === level);
    if (formatFilter === "all") return list;
    return list.filter((_, index) => (formatFilter === "video" ? index % 2 === 0 : index % 2 === 1));
  }, [category, level, formatFilter]);

  const showLevels = category !== "elite";
  // 精英班对齐分享稿产品卡（前三门）；第四门「萌宠」仍保留在数据里但不占目录首屏。
  const eliteCourses = FEATURED.slice(0, 3);

  return (
    <div className={styles.root}>
      <section className={styles.hero} aria-labelledby="academy-title">
        <div className={styles.heroMedia}>
          <video
            ref={videoRef}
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
          {/* Share `.hero-overlay`: one absolute layer = gradient + copy (not a separate scrim). */}
          <div className={styles.heroOverlay}>
            <div className={styles.heroRow} ref={heroRowRef}>
              <div className={styles.heroIntro}>
                <div className={styles.heroKicker} aria-hidden="true">
                  <Laurel className={`${styles.laurel} ${styles.laurelFlip}`} />
                  <span className={styles.kickerText}>{copy.heroKicker}</span>
                  <Laurel className={styles.laurel} />
                </div>
                <p className={styles.heroKickerLabel}>{copy.heroLabel}</p>
                <h1 id="academy-title" className={styles.heroTitle}>
                  {lang === "zh" ? (
                    <>
                      让每一份灵感，
                      <br className={styles.titleBreak} />
                      都成为被看见的爆款。
                    </>
                  ) : (
                    copy.heroTitle
                  )}
                </h1>
                <p className={styles.heroLead}>{copy.heroLead}</p>
              </div>

              <div className={styles.recruit}>
                <button
                  type="button"
                  className={styles.recruitCta}
                  aria-expanded={qrOpen}
                  aria-controls="academy-recruit-qr"
                  aria-haspopup="dialog"
                  onClick={() => setQrOpen((open) => !open)}
                >
                  <UseAnimIcon name="identity-users" size={16} hoverPlay={false} aria-hidden="true" />
                  {copy.recruit}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.columnShell} data-academy-column="">
      <div className={styles.column} ref={columnRef}>
      <section className={styles.block} aria-labelledby="academy-hot">
        <div className={styles.sectionHead}>
          <h2 id="academy-hot" className={styles.sectionTitle}>
            {copy.hotTitle}
          </h2>
        </div>
        <ul className={styles.hotGrid}>
          {HOT_COURSES.map((course) => {
            const href = courseHref(course.hrefGroup, course.hrefIndex);
            return (
              <li key={course.title} className={styles.hotCard}>
                <Link to={href} className={styles.hotCover} tabIndex={-1} aria-hidden="true">
                  <img src={academyImg(course.cover)} alt="" loading="lazy" />
                </Link>
                <div className={styles.hotBody}>
                  <div className={styles.hotTitleRow}>
                    <Link to={href} className={styles.hotCardTitle}>
                      {course.title}
                    </Link>
                    <span className={styles.hotSold}>{copy.hotSold(course.sold)}</span>
                  </div>
                  <p className={styles.hotPerk}>
                    {lang === "zh"
                      ? "开通会员即赠本课 · 跟练送积分 · 优秀作品直通赛事评审"
                      : "Included with membership · Bonus credits · Top entries fast-tracked"}
                  </p>
                  <div className={styles.hotFoot}>
                    <p className={styles.hotPrice}>
                      <span>{copy.hotPriceMember}</span>
                      <s>{course.priceWas}</s>
                    </p>
                    <button
                      type="button"
                      className={styles.hotCta}
                      onClick={() => navigate("/vip")}
                    >
                      <UseAnimIcon name="tools-sparkles" size={14} hoverPlay={false} aria-hidden="true" />
                      {copy.hotCta}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={`${styles.block} ${styles.mentorSection}`} aria-labelledby="academy-mentors">
        <MentorCarousel title={copy.mentorsTitle} sub={copy.mentorsSub} />
      </section>

      <section className={styles.block} aria-labelledby="academy-catalog">
        <div className={styles.sectionHead}>
          <div className={styles.courseTabs} role="tablist" aria-label={copy.coursesTitle}>
            {CATEGORY_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`academy-cat-${id}`}
                aria-selected={category === id}
                className={styles.courseTab}
                data-on={category === id || undefined}
                data-tooltip={
                  id === "short"
                    ? lang === "zh"
                      ? "百万播放创作者实战体系"
                      : "Practical system by million-view creators"
                    : id === "drama"
                      ? lang === "zh"
                        ? "从剧本到成片的爆款短剧课"
                        : "End-to-end hit short-drama courses"
                      : lang === "zh"
                        ? "全国头部 MCN 联合开发"
                        : "Co-developed with top MCNs"
                }
                onClick={() => {
                  setCategory(id);
                  if (id !== "elite") setLevel("qihang");
                }}
              >
                {copy.categories[id]}
              </button>
            ))}
          </div>
        </div>

        {showLevels ? (
          <div className={styles.levelBar}>
            <SegmentedControl
              className={styles.levelTabs}
              size="sm"
              label={lang === "zh" ? "课程级别" : "Course level"}
              value={level}
              onValueChange={(next) => setLevel(next as CourseLevel)}
              options={COURSE_LEVELS.map((item) => ({
                value: item.id,
                label: lang === "zh" ? item.zh : item.en,
              }))}
            />
            <div className={styles.levelTools}>
            <Popover.Root open={formatOpen} onOpenChange={setFormatOpen}>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  className={styles.formatTrigger}
                  aria-haspopup="listbox"
                  aria-expanded={formatOpen}
                >
                  <span>
                    {formatFilter === "all"
                      ? lang === "zh"
                        ? "全部形式"
                        : "All formats"
                      : formatFilter === "video"
                        ? lang === "zh"
                          ? "视频"
                          : "Video"
                        : lang === "zh"
                          ? "图文"
                          : "Article"}
                  </span>
                  <UseAnimIcon name="arrows-chevron-down" size={14} hoverPlay={false} aria-hidden="true" />
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content className={styles.formatMenu} role="listbox" align="end" sideOffset={6}>
                  {(
                    [
                      { id: "all", zh: "全部", en: "All" },
                      { id: "video", zh: "视频", en: "Video" },
                      { id: "article", zh: "图文", en: "Article" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={formatFilter === item.id}
                      className={styles.formatOption}
                      data-on={formatFilter === item.id || undefined}
                      onClick={() => {
                        setFormatFilter(item.id);
                        setFormatOpen(false);
                      }}
                    >
                      {lang === "zh" ? item.zh : item.en}
                    </button>
                  ))}
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>

            <Popover.Root open={historyOpen} onOpenChange={setHistoryOpen}>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  className={styles.formatTrigger}
                  aria-haspopup="dialog"
                  aria-expanded={historyOpen}
                >
                  <UseAnimIcon name="schedule-clock" size={14} hoverPlay={false} aria-hidden="true" />
                  <span>{lang === "zh" ? "观看记录" : "History"}</span>
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  className={styles.historyPopover}
                  align="end"
                  sideOffset={8}
                  collisionPadding={12}
                  aria-label={copy.historyTitle}
                >
                  <div className={styles.historyPopoverHead}>{copy.historyTitle}</div>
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
                              <span className={styles.historyBar} aria-hidden="true">
                                <span style={{ width: `${pct}%` }} />
                              </span>
                            </span>
                            <span className={styles.historyInfo}>
                              <span className={styles.historyTitle}>{item.title}</span>
                              <span className={styles.historySub}>
                                <span>{item.mentor}</span>
                                <span>{copy.historyProgress(pct)}</span>
                              </span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
            </div>
          </div>
        ) : null}

        <h2 id="academy-catalog" className={styles.srOnly}>
          {copy.coursesTitle}
        </h2>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={category === "elite" ? "elite" : `${category}-${level}`}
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
            {category === "elite" ? (
              <ul className={styles.featured}>
                {eliteCourses.map((course) => {
                  const featuredIndex = FEATURED.indexOf(course);
                  const href = courseHref("featured", featuredIndex);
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
                          <button
                            type="button"
                            className={styles.featuredEnroll}
                            onClick={() => navigate(href)}
                          >
                            {copy.goLearn}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : catalogItems.length === 0 ? (
              <p className={styles.empty}>{copy.catalogEmpty}</p>
            ) : (
              <ul className={styles.classGrid}>
                {catalogItems.map((course) => (
                  <li key={`${course.category}-${course.level}-${course.title}`}>
                    <Link to={catalogCourseHref(course)} className={styles.classCard}>
                      <span className={styles.classCover}>
                        <img src={academyImg(course.cover)} alt="" loading="lazy" />
                        {course.tag === "new" ? (
                          <span className={`${styles.courseTag} ${styles.tagNew}`}>{copy.tagNew}</span>
                        ) : null}
                        {course.tag === "vip" ? (
                          <span className={`${styles.courseTag} ${styles.tagVip}`}>{copy.tagVip}</span>
                        ) : null}
                      </span>
                      <span className={styles.classTitle}>{course.title}</span>
                      <span className={styles.classMeta}>
                        <Avatar name={course.mentor} src={academyImg(course.avatar)} size="sm" />
                        <span className={styles.classMentor}>{course.mentor}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      </div>
      </div>

      {qrOpen
        ? createPortal(
            <div className={styles.qrScrim} role="presentation" onClick={() => setQrOpen(false)}>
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

function Laurel({ className }: { className?: string }) {
  return <img className={className} src={HERO_LAUREL} alt="" decoding="async" aria-hidden="true" />;
}

function MentorLaurel({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 36 68" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="mentor-laurel-g" x1="18" y1="2" x2="18" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9E978B" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#CBB592" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#E6BF7A" />
        </linearGradient>
      </defs>
      <path d="M14 2C8 7 8 17 13 24C19 18 20 8 14 2Z" fill="url(#mentor-laurel-g)" />
      <path d="M32 16C23 17 17 24 16 33C25 32 32 25 32 16Z" fill="url(#mentor-laurel-g)" />
      <path d="M34 34C24 35 17 42 15 51C25 50 33 43 34 34Z" fill="url(#mentor-laurel-g)" />
      <path d="M26 57C17 54 8 56 2 62C10 66 19 64 26 57Z" fill="url(#mentor-laurel-g)" />
    </svg>
  );
}

function MentorCarousel({ title, sub }: { title: string; sub: string }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const measure = () => {
      const card = track.querySelector<HTMLElement>(`.${styles.mentorCard}`);
      if (!card) return;
      const gap = Number.parseFloat(getComputedStyle(track).gap) || 20;
      const cardWidth = card.offsetWidth + gap;
      const visible = Math.max(1, Math.floor((viewport.clientWidth + gap) / cardWidth));
      const count = Math.max(1, Math.ceil(MENTORS.length / visible));
      setPageCount(count);
      setPage((current) => Math.min(current, count - 1));
    };

    measure();
    let timer = 0;
    const debounced = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 150);
    };
    const observer = new ResizeObserver(debounced);
    observer.observe(viewport);
    observer.observe(track);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport) return;
    const card = track.querySelector<HTMLElement>(`.${styles.mentorCard}`);
    if (!card) return;
    const gap = Number.parseFloat(getComputedStyle(track).gap) || 20;
    const cardWidth = card.offsetWidth + gap;
    const visible = Math.max(1, Math.floor((viewport.clientWidth + gap) / cardWidth));
    const offset = page * visible * cardWidth;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.style.transition = reduce ? "none" : "transform 0.45s var(--ease-standard, ease)";
    track.style.transform = `translateX(-${offset}px)`;
  }, [page, pageCount]);

  return (
    <>
      <div className={styles.mentorHead}>
        <div className={styles.mentorHeadCopy}>
          <div className={styles.mentorTitleRow}>
            <MentorLaurel className={`${styles.mentorLaurel} ${styles.mentorLaurelRight}`} />
            <h2 id="academy-mentors" className={styles.mentorSectionTitle}>
              {title}
            </h2>
            <MentorLaurel className={styles.mentorLaurel} />
          </div>
          <p className={styles.mentorSub}>{sub}</p>
        </div>
        {pageCount > 1 ? (
          <div className={styles.mentorNav}>
            <button
              type="button"
              className={styles.mentorArrow}
              aria-label="Previous mentors"
              disabled={page <= 0}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            >
              <UseAnimIcon name="arrows-chevron-left" size={16} hoverPlay={false} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.mentorArrow}
              aria-label="Next mentors"
              disabled={page >= pageCount - 1}
              onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
            >
              <UseAnimIcon name="arrows-chevron-right" size={16} hoverPlay={false} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
      <div className={styles.mentorCarousel}>
      <div ref={viewportRef} className={styles.mentorCardViewport}>
        <div ref={trackRef} className={styles.mentorCardTrack}>
          {MENTORS.map((mentor) => {
            const lines = topicLines(mentor.topic);
            return (
              <article key={mentor.name} className={styles.mentorCard}>
                <div className={styles.mentorPhoto}>
                  <img src={academyImg(mentor.avatar)} alt="" loading="lazy" />
                </div>
                <div className={styles.mentorTag}>
                  <strong>{mentor.name}</strong>
                  <small>{mentor.tagLine}</small>
                </div>
                <div className={styles.mentorCardBody}>
                  <h3 className={styles.mentorTopic}>
                    {lines.map((line) => (
                      <span key={line}>
                        {line}
                        <br />
                      </span>
                    ))}
                  </h3>
                  <p className={styles.mentorQuote}>“ {mentor.quote} ”</p>
                  <div className={styles.mentorFooter}>
                    <Avatar name={mentor.name} src={academyImg(mentor.avatar)} size="sm" />
                    <div className={styles.mentorWho}>
                      <b>{mentor.name}</b>
                      <span>· {mentor.role}</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      </div>
    </>
  );
}
