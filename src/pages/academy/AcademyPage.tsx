import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import BoringAvatar from "boring-avatars";
import { Avatar, AVATAR_COLORS } from "@/components/arc/avatar/avatar";
import { Badge, type BadgeTone } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { motionTokens } from "@/components/arc/lib/motion-tokens";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  CAMPS,
  CATALOG,
  COURSE_LEVELS,
  FEATURED,
  HOT_COURSES,
  HERO_POSTER,
  HERO_LAUREL,
  HERO_VIDEO,
  mentorPhoto,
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
import { Button } from "@/components/arc/button/button";
import styles from "./AcademyPage.module.css";

const CATEGORY_ORDER: CourseCategory[] = ["short", "drama", "elite", "camp"];
const BADGE_TONE: Record<FeaturedTone, BadgeTone> = { hot: "info", ticket: "neutral", new: "info" };

function AcademyAvatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const photo = mentorPhoto(name);
  if (photo) return <img className={styles.mentorFace} data-size={size} src={photo} alt="" />;
  return <Avatar name={name} size={size} />;
}

function VerifiedMark() {
  return (
    <span className={styles.verifiedMark} aria-hidden="true">
      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 6.2 5 8.5 9.5 3.8" />
      </svg>
    </span>
  );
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
    let lastTs = 0;
    let room = 0;
    let viewTop = 0;
    let viewH = 1;
    let lastGrow = "";
    let lastShift = "";
    const FRAME_MS = 1000 / 60;

    const measure = () => {
      const rootRect = scrollRoot?.getBoundingClientRect();
      viewTop = rootRect?.top ?? 0;
      viewH = (rootRect?.height ?? window.innerHeight) || 1;
      const page = node.closest("[data-academy-column]") as HTMLElement | null;
      const pageRect = page?.getBoundingClientRect();
      const padL = page ? parseFloat(getComputedStyle(page).paddingLeft) || 0 : 0;
      const contentLeft = (pageRect?.left ?? node.getBoundingClientRect().left) + padL;
      const paneLeft = rootRect?.left ?? 0;
      room = Math.max(0, contentLeft - paneLeft - 28);
    };

    const writeBleed = (grow: string, shift: string) => {
      if (grow === lastGrow && shift === lastShift) return;
      lastGrow = grow;
      lastShift = shift;
      for (const el of [node, heroRowRef.current]) {
        el?.style.setProperty("--bleed-grow", grow);
        el?.style.setProperty("--bleed-shift", shift);
      }
    };

    const sync = (ts = 0) => {
      frame = 0;
      if (duo?.matches) {
        clearBleed();
        lastGrow = "0px";
        lastShift = "0px";
        return;
      }
      /* Cap the bleed updates at 60fps so ProMotion/120Hz screens stay even. */
      if (ts && lastTs && ts - lastTs < FRAME_MS - 0.4) {
        frame = requestAnimationFrame(sync);
        return;
      }
      lastTs = ts || lastTs;
      const rect = node.getBoundingClientRect();
      /* Stay flush with the page column by default. Only expand after the
         column has scrolled past mid-viewport, finishing near the sticky top. */
      const start = viewTop + viewH * 0.48;
      const end = viewTop + Math.min(96, viewH * 0.1);
      const progress = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, start - end)));
      writeBleed(`${room * 2 * progress}px`, `${-room * progress}px`);
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(sync);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    const onDuoChange = () => {
      if (duo?.matches) clearBleed();
      else {
        measure();
        sync();
      }
    };

    measure();
    sync();
    scrollRoot?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    duo?.addEventListener("change", onDuoChange);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      scrollRoot?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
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
    if (category === "elite" || category === "camp") return [] as CatalogCourse[];
    const list = CATALOG.filter((course) => course.category === category && course.level === level);
    if (formatFilter === "all") return list;
    return list.filter((_, index) => (formatFilter === "video" ? index % 2 === 0 : index % 2 === 1));
  }, [category, level, formatFilter]);

  const catalogGroups = [
    { id: "required" as const, courses: catalogItems.filter((course) => course.required) },
    { id: "elective" as const, courses: catalogItems.filter((course) => !course.required) },
  ].filter((group) => group.courses.length > 0);

  const showLevels = category !== "elite" && category !== "camp";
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
                <p className={styles.heroKickerLabel}>{copy.heroLabel}</p>
                <div className={styles.heroKicker} aria-hidden="true">
                  <Laurel className={`${styles.laurel} ${styles.laurelFlip}`} />
                  <span className={styles.kickerText}>{copy.heroKicker}</span>
                  <Laurel className={styles.laurel} />
                </div>
                <h1 id="academy-title" className={styles.heroTitle}>
                  {lang === "zh" ? (
                    <>
                      让每一份灵感，
                      <br className={styles.titleBreak} />
                      都成为被看见的爆款
                    </>
                  ) : (
                    copy.heroTitle
                  )}
                </h1>
                <p className={styles.heroLead}>{copy.heroLead}</p>
              </div>

              <div className={styles.recruit}>
                <Button
                  type="button"
                  variant="secondary"
                  aria-expanded={qrOpen}
                  aria-controls="academy-recruit-qr"
                  aria-haspopup="dialog"
                  onClick={() => setQrOpen((open) => !open)}
                >
                  <UseAnimIcon name="identity-users" size={16} hoverPlay={false} aria-hidden="true" />
                  {copy.recruit}
                </Button>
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
                  <span className={styles.hotSold}>{copy.hotSold(course.sold)}</span>
                </Link>
                <div className={styles.hotBody}>
                  <div className={styles.hotTitleRow}>
                    <Link to={href} className={styles.hotCardTitle}>
                      {course.title}
                    </Link>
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
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => navigate("/vip")}
                    >
                      <UseAnimIcon name="tools-sparkles" size={14} hoverPlay={false} aria-hidden="true" />
                      {copy.hotCta}
                    </Button>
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
                      : id === "elite"
                        ? lang === "zh"
                          ? "全国头部 MCN 联合开发"
                          : "Co-developed with top MCNs"
                        : lang === "zh"
                          ? "跟着导师实操带练，结营拿作品"
                          : "Hands-on camps with mentors"
                }
                onClick={() => {
                  setCategory(id);
                  if (id === "short" || id === "drama") setLevel("qihang");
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
            key={category === "elite" || category === "camp" ? category : `${category}-${level}`}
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
                            <span className={styles.verifiedAvatar}>
                              <AcademyAvatar name={course.author} size="sm" />
                              <VerifiedMark />
                            </span>
                            <span className={styles.featuredMetaText}>
                              <span className={styles.featuredAuthorName}>{course.author}</span>
                              <span className={styles.learners}>
                                <UseAnimIcon name="identity-users" size={14} hoverPlay={false} aria-hidden="true" />
                                {copy.learners(course.learners)}
                              </span>
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="secondary"
                            className={styles.featuredEnroll}
                            onClick={() => navigate(href)}
                          >
                            {copy.goLearn}
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : category === "camp" ? (
              <ul className={styles.featured}>
                {CAMPS.map((camp) => {
                  const href = courseHref("activity", camp.activityIndex);
                  return (
                    <li key={camp.title} className={styles.featuredItem}>
                      <Link to={href} className={styles.featuredCover} tabIndex={-1} aria-hidden="true">
                        <img src={academyImg(camp.cover)} alt="" loading="lazy" />
                        <Badge className={styles.coverBadge} tone={BADGE_TONE[camp.tone]} pill>
                          {lang === "zh" ? camp.badge : camp.badgeEn}
                        </Badge>
                      </Link>
                      <div className={styles.featuredBody}>
                        <h3 className={styles.featuredTitle}>
                          <Badge className={styles.titleBadge} tone={BADGE_TONE[camp.tone]} size="sm" pill>
                            {lang === "zh" ? camp.badge : camp.badgeEn}
                          </Badge>
                          <Link to={href}>{camp.title}</Link>
                        </h3>
                        <p className={styles.featuredDesc}>{camp.desc}</p>
                        <ul className={styles.features}>
                          {camp.features.map((feature) => (
                            <li key={feature}>{feature}</li>
                          ))}
                        </ul>
                        <div className={styles.featuredFoot}>
                          <div className={styles.featuredMeta}>
                            <span className={styles.verifiedAvatar}>
                              <AcademyAvatar name={camp.host} size="sm" />
                              <VerifiedMark />
                            </span>
                            <span className={styles.featuredMetaText}>
                              <span className={styles.featuredAuthorName}>{camp.host}</span>
                              <span className={styles.learners}>
                                <UseAnimIcon name="identity-users" size={14} hoverPlay={false} aria-hidden="true" />
                                {copy.learners(camp.learners)}
                              </span>
                              <span className={styles.learners}>
                                <UseAnimIcon name="schedule-clock" size={14} hoverPlay={false} aria-hidden="true" />
                                {camp.startsAt} {lang === "zh" ? "开营" : "starts"}
                              </span>
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="secondary"
                            className={styles.featuredEnroll}
                            onClick={() => navigate(href)}
                          >
                            {copy.goLearn}
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : catalogItems.length === 0 ? (
              <p className={styles.empty}>{copy.catalogEmpty}</p>
            ) : (
              <div className={styles.classGroups}>
                {catalogGroups.map((group) => (
                  <section key={group.id} aria-labelledby={`academy-${group.id}`}>
                    <header className={styles.classGroupHead}>
                      <h3 id={`academy-${group.id}`} className={styles.classGroupTitle}>
                        {copy[group.id].title}
                      </h3>
                      <span className={styles.classGroupCount}>{copy.courseCount(group.courses.length)}</span>
                      <p className={styles.classGroupSub}>{copy[group.id].sub}</p>
                    </header>
                    <ul className={styles.classGrid}>
                      {group.courses.map((course) => (
                        <li key={`${course.category}-${course.level}-${course.title}`}>
                          <Link
                            to={catalogCourseHref(course)}
                            className={styles.classCard}
                            onMouseEnter={(event) => {
                              const video = event.currentTarget.querySelector("video");
                              if (video && !reducedMotion) video.play().catch(() => {});
                            }}
                            onMouseLeave={(event) => {
                              const video = event.currentTarget.querySelector("video");
                              if (!video) return;
                              video.pause();
                              video.currentTime = 0;
                            }}
                          >
                            <span className={styles.classCover}>
                              {course.preview ? (
                                <video src={course.preview} poster={academyImg(course.cover)} muted loop playsInline preload="metadata" />
                              ) : (
                                <img src={academyImg(course.cover)} alt="" loading="lazy" />
                              )}
                              {course.tag === "new" ? (
                                <span className={`${styles.courseTag} ${styles.tagNew}`}>{copy.tagNew}</span>
                              ) : null}
                              {course.tag === "vip" ? (
                                <span className={`${styles.courseTag} ${styles.tagVip}`}>{copy.tagVip}</span>
                              ) : null}
                            </span>
                            <span className={styles.classMeta}>
                              <span className={styles.verifiedAvatar}>
                                <AcademyAvatar name={course.mentor} size="md" />
                                <VerifiedMark />
                              </span>
                              <span className={styles.classCopy}>
                                <span className={styles.classTitle}>{course.title}</span>
                                <span className={styles.classMentor}>{course.mentor}</span>
                              </span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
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
      // clientWidth includes glow padding; size pages against the content box (cqw).
      const padX =
        Number.parseFloat(getComputedStyle(viewport).paddingLeft) +
        Number.parseFloat(getComputedStyle(viewport).paddingRight);
      const contentWidth = Math.max(0, viewport.clientWidth - padX);
      const visible = Math.max(1, Math.floor((contentWidth + gap) / cardWidth));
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
    const padX =
      Number.parseFloat(getComputedStyle(viewport).paddingLeft) +
      Number.parseFloat(getComputedStyle(viewport).paddingRight);
    const contentWidth = Math.max(0, viewport.clientWidth - padX);
    const visible = Math.max(1, Math.floor((contentWidth + gap) / cardWidth));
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
            return (
              <article key={mentor.name} className={styles.mentorCard}>
                <div className={styles.mentorPhoto}>
                  {mentorPhoto(mentor.name) ? (
                    <img src={mentorPhoto(mentor.name)} alt="" loading="lazy" />
                  ) : /^https?:\/\//.test(mentor.avatar) ? (
                    <BoringAvatar
                      name={mentor.name}
                      variant="marble"
                      colors={AVATAR_COLORS}
                      square
                      size={400}
                    />
                  ) : (
                    <img src={academyImg(mentor.avatar)} alt="" loading="lazy" />
                  )}
                </div>
                <div className={styles.mentorTag}>
                  <small>{mentor.tagLine}</small>
                </div>
                <div className={styles.mentorCardBody}>
                  <div className={styles.mentorFooter}>
                    <AcademyAvatar name={mentor.name} size="md" />
                    <div className={styles.mentorWho}>
                      <b>{mentor.name}</b>
                      <span>{mentor.role}</span>
                    </div>
                  </div>
                  <h3 className={styles.mentorTopic}>{mentor.topic}</h3>
                  <p className={styles.mentorQuote}>“ {mentor.quote} ”</p>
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
