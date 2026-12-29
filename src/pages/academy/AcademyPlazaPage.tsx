import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge, type BadgeTone } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { motionTokens } from "@/components/arc/lib/motion-tokens";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  CAMPS,
  CATALOG,
  COURSE_LEVELS,
  FEATURED,
  mentorPhoto,
  MENTORS,
  academyImg,
  catalogCourseHref,
  courseHref,
  type CatalogCourse,
  type CourseCategory,
  type CourseLevel,
  type FeaturedTone,
} from "./academyData";
import { COPY, type Lang } from "./academyCopy";
import { CourseCategoryTabs } from "./CourseCategoryTabs";
import styles from "./AcademyPage.module.css";
import course from "./AcademyCoursePage.module.css";

const BADGE_TONE: Record<FeaturedTone, BadgeTone> = { hot: "info", ticket: "neutral", new: "info" };

export function AcademyAvatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const photo = mentorPhoto(name);
  if (photo) return <img className={styles.mentorFace} data-size={size} src={photo} alt="" />;
  return <Avatar name={name} size={size} />;
}

export function VerifiedMark() {
  return (
    <span className={styles.verifiedMark} aria-hidden="true">
      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 6.2 5 8.5 9.5 3.8" />
      </svg>
    </span>
  );
}

/** 课程广场：学院的二级页，导师团 + 全部课程目录. */
export function AcademyPlazaPage() {
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const [category, setCategory] = useState<CourseCategory>("short");
  const [level, setLevel] = useState<CourseLevel>("qihang");
  const [formatFilter, setFormatFilter] = useState<"all" | "video" | "article">("all");
  const [formatOpen, setFormatOpen] = useState(false);
  const [mentorFilter, setMentorFilter] = useState<string | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const catalogRef = useRef<HTMLElement>(null);

  /* Clicking a mentor shows their own course list in the catalog below. Clicking again clears it. */
  const selectMentor = (name: string) => {
    if (mentorFilter === name) {
      setMentorFilter(null);
      return;
    }
    setMentorFilter(name);
    setCategory("short");
    setFormatFilter("all");
    catalogRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };

  const catalogItems = useMemo(() => {
    if (mentorFilter) return CATALOG.filter((course) => course.mentor === mentorFilter);
    if (category === "elite" || category === "camp") return [] as CatalogCourse[];
    const list = CATALOG.filter((course) => course.category === category && course.level === level);
    if (formatFilter === "all") return list;
    return list.filter((course, index) => {
      const fmt = course.format ?? (index % 2 === 0 ? "video" : "article");
      return fmt === formatFilter;
    });
  }, [category, level, formatFilter, mentorFilter]);

  const catalogGroups = [
    { id: "required" as const, courses: catalogItems.filter((course) => course.required) },
    { id: "elective" as const, courses: catalogItems.filter((course) => !course.required) },
  ].filter((group) => group.courses.length > 0);

  const showLevels = !mentorFilter && category !== "elite" && category !== "camp";
  // 精英班对齐分享稿产品卡（前三门）；第四门「萌宠」仍保留在数据里但不占目录首屏。
  const eliteCourses = FEATURED.slice(0, 3);

  return (
    <div className={`${course.page} ${styles.plaza}`}>
      <div className={styles.plazaTop}>
        <button
          type="button"
          className={styles.plazaBack}
          aria-label={copy.back}
          onClick={() => navigate("/academy")}
        >
          <UseAnimIcon name="arrows-arrow-left" size={18} hoverPlay={false} aria-hidden="true" />
        </button>
        <h1 className={styles.plazaTitle}>{copy.plazaTitle}</h1>
      </div>

      <div className={styles.plazaLayout}>
      <section className={`${styles.block} ${styles.mentorSection}`} aria-labelledby="academy-mentors">
        <MentorCarousel
          title={copy.mentorsTitle}
          sub={copy.mentorsSub}
          activeMentor={mentorFilter}
          onSelect={selectMentor}
          selectHint={lang === "zh" ? "查看 TA 的课程" : "See their courses"}
          clearHint={lang === "zh" ? "取消查看" : "Clear selection"}
          activeLabel={lang === "zh" ? "查看中" : "Viewing"}
        />
      </section>

      <section ref={catalogRef} className={`${styles.block} ${styles.catalogAnchor}`} aria-labelledby="academy-catalog">
        <h2 id="academy-catalog" className={styles.srOnly}>
          {copy.coursesTitle}
        </h2>
        <div className={`${styles.sectionHead} ${styles.plazaTabsHead}`}>
          <CourseCategoryTabs
            categories={copy.categories}
            categorySub={copy.categorySub}
            value={category}
            ariaLabel={copy.coursesTitle}
            onSelect={(id) => {
              setMentorFilter(null);
              setCategory(id);
              if (id === "short" || id === "drama") setLevel("qihang");
            }}
          />
        </div>

        {mentorFilter ? (
          <div className={styles.mentorFilterBar}>
            <span className={styles.mentorFilterLabel}>
              <span className={styles.verifiedAvatar}>
                <AcademyAvatar name={mentorFilter} size="sm" />
                <VerifiedMark />
              </span>
              <span>
                {lang === "zh"
                  ? `${mentorFilter} 的课程 · ${catalogItems.length} 门`
                  : `Courses by ${mentorFilter} · ${catalogItems.length}`}
              </span>
            </span>
            <button type="button" className={styles.mentorFilterClear} onClick={() => setMentorFilter(null)}>
              {lang === "zh" ? "查看全部课程" : "View all courses"}
              <span aria-hidden="true">×</span>
            </button>
          </div>
        ) : null}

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
            </div>
          </div>
        ) : null}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mentorFilter ? `mentor-${mentorFilter}` : category === "elite" || category === "camp" ? category : `${category}-${level}`}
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
                          <div className={styles.featuredAction}>
                            <span className={styles.featuredPriceGroup}>
                              <span className={styles.featuredPrice}>¥{course.price}</span>
                              <span className={styles.featuredVipFree}>
                                {lang === "zh" ? "会员免费" : "Free for VIP"}
                              </span>
                            </span>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              className={styles.featuredEnroll}
                              onClick={() => navigate(href)}
                            >
                              {lang === "zh" ? "立即购买" : "Buy now"}
                            </Button>
                          </div>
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
              <div className={styles.emptyState}>
                {mentorFilter ? (
                  <>
                    <span className={styles.emptyAvatar}>
                      <span className={styles.verifiedAvatar}>
                        <AcademyAvatar name={mentorFilter} size="lg" />
                        <VerifiedMark />
                      </span>
                    </span>
                    <p className={styles.emptyTitle}>
                      {lang === "zh" ? `${mentorFilter} 暂未上架课程` : `${mentorFilter} has no courses yet`}
                    </p>
                    <p className={styles.emptyHint}>
                      {lang === "zh" ? "可以换一位导师看看，或回到全部课程继续逛" : "Try another mentor, or browse all courses"}
                    </p>
                    <Button type="button" variant="secondary" size="sm" onClick={() => setMentorFilter(null)}>
                      {lang === "zh" ? "查看全部课程" : "View all courses"}
                    </Button>
                  </>
                ) : (
                  <>
                    <p className={styles.emptyTitle}>{copy.catalogEmpty}</p>
                    <p className={styles.emptyHint}>
                      {lang === "zh" ? "换个级别或形式再看看" : "Try another level or format"}
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className={styles.classGroups}>
                {catalogGroups.map((group) => {
                  const groupKey = `${category}-${level}-${group.id}`;
                  const isExpanded = Boolean(expandedGroups[groupKey]);
                  const hasMore = group.courses.length > 4;
                  const visibleCourses = hasMore && !isExpanded ? group.courses.slice(0, 4) : group.courses;
                  return (
                  <div key={group.id} className={styles.classGroup}>
                    <div className={styles.classGroupHead}>
                      <h3 className={styles.classGroupTitle}>{copy[group.id].title}</h3>
                      <span className={styles.classGroupCount}>{copy.courseCount(group.courses.length)}</span>
                      <p className={styles.classGroupSub}>{copy[group.id].sub}</p>
                      {hasMore ? (
                        <button
                          type="button"
                          className={styles.classGroupMore}
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }))
                          }
                        >
                          <span>{isExpanded ? copy.readLess : copy.readMore}</span>
                          <UseAnimIcon
                            name={isExpanded ? "arrows-chevron-up" : "arrows-chevron-right"}
                            size={14}
                            hoverPlay={false}
                            aria-hidden="true"
                          />
                        </button>
                      ) : null}
                    </div>
                    <ul className={styles.classGrid}>
                      {visibleCourses.map((course) => {
                        const [headline, quote] = course.title.split(/[：:]/, 2);
                        const badgeText =
                          course.format === "article"
                            ? lang === "zh"
                              ? "图文"
                              : "Article"
                            : course.tag === "new"
                            ? copy.tagNew
                            : course.tag === "vip"
                              ? copy.tagVip
                              : course.required
                                ? lang === "zh"
                                  ? "必修"
                                  : "Required"
                                : lang === "zh"
                                  ? "选修"
                                  : "Elective";
                        return (
                          <li key={`${course.category}-${course.level}-${course.title}`}>
                            <Link
                              to={catalogCourseHref(course)}
                              className={styles.classCardRich}
                              data-course={course.title}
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
                                <span className={styles.classBadge}>{badgeText}</span>
                              </span>
                              <span className={styles.classHead}>
                                <span className={styles.classHeadCopy}>
                                  <span className={styles.classHeadline}>{headline?.trim() || course.title}</span>
                                  {quote ? <span className={styles.classQuote}>“{quote.trim()}”</span> : null}
                                </span>
                                <span className={styles.classAuthorRow}>
                                  <span className={styles.verifiedAvatar}>
                                    <AcademyAvatar name={course.mentor} size="sm" />
                                    <VerifiedMark />
                                  </span>
                                  <span className={styles.classMentor}>{course.mentor}</span>
                                  <span className={styles.classStart}>{copy.startLearn}</span>
                                </span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>
      </div>
    </div>
  );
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

function MentorCarousel({
  title,
  sub,
  activeMentor,
  onSelect,
  selectHint,
  clearHint,
  activeLabel,
}: {
  title: string;
  sub: string;
  activeMentor: string | null;
  onSelect: (name: string) => void;
  selectHint: string;
  clearHint: string;
  activeLabel: string;
}) {
  const reducedMotion = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const dragRef = useRef<{
    tracking: boolean;
    dragging: boolean;
    pointerId: number | null;
    startX: number;
    startScroll: number;
  }>({
    tracking: false,
    dragging: false,
    pointerId: null,
    startX: 0,
    startScroll: 0,
  });
  const [dragging, setDragging] = useState(false);

  /* Seamless auto-scroll driven by scrollLeft so manual drag & wheel never jump back. */
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    let carry = 0;
    const step = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!pausedRef.current && !dragRef.current.dragging && !activeMentor) {
        const half = el.scrollWidth / 2;
        if (half > 0) {
          carry += (dt * 36) / 1000;
          if (carry >= 1) {
            const px = Math.floor(carry);
            carry -= px;
            el.scrollLeft += px;
            if (el.scrollLeft >= half) el.scrollLeft -= half;
          }
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, activeMentor]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    /* Touch already scrolls natively; mouse drag starts only after a clear threshold so clicks still select. */
    if (event.pointerType === "touch" || event.button !== 0) return;
    const el = viewportRef.current;
    if (!el) return;
    dragRef.current = {
      tracking: true,
      dragging: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: el.scrollLeft,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.tracking) return;
    const el = viewportRef.current;
    if (!el) return;
    const dx = event.clientX - dragRef.current.startX;
    if (!dragRef.current.dragging) {
      if (Math.abs(dx) < 10) return;
      dragRef.current.dragging = true;
      setDragging(true);
      el.setPointerCapture(event.pointerId);
    }
    const half = el.scrollWidth / 2;
    let next = dragRef.current.startScroll - dx;
    if (half > 0) {
      if (next < 0) {
        next += half;
        dragRef.current.startScroll += half;
        dragRef.current.startX = event.clientX;
      } else if (next >= half) {
        next -= half;
        dragRef.current.startScroll -= half;
        dragRef.current.startX = event.clientX;
      }
    }
    el.scrollLeft = next;
  };

  const endDrag = () => {
    if (!dragRef.current.tracking) return;
    const wasDragging = dragRef.current.dragging;
    const el = viewportRef.current;
    if (el && dragRef.current.pointerId != null && el.hasPointerCapture(dragRef.current.pointerId)) {
      el.releasePointerCapture(dragRef.current.pointerId);
    }
    dragRef.current = {
      tracking: false,
      dragging: false,
      pointerId: null,
      startX: 0,
      startScroll: 0,
    };
    if (wasDragging) {
      setDragging(false);
      /* Swallow the click that follows a real drag so we don't toggle a mentor by accident. */
      const swallow = (clickEvent: MouseEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
      };
      el?.addEventListener("click", swallow, { capture: true, once: true });
    }
  };

  const renderItems = (dup: boolean) =>
    MENTORS.map((mentor) => {
      const photo = mentorPhoto(mentor.name);
      const badge = mentor.tagLine.split("·")[0]?.trim() || mentor.role;
      const isActive = activeMentor === mentor.name;
      const tip = isActive ? clearHint : selectHint;
      return (
        <button
          type="button"
          key={dup ? `${mentor.name}-dup` : mentor.name}
          className={styles.mentorStory}
          data-active={isActive || undefined}
          aria-label={`${mentor.name} · ${tip}`}
          aria-pressed={isActive || undefined}
          aria-hidden={dup || undefined}
          tabIndex={dup ? -1 : undefined}
          onClick={() => onSelect(mentor.name)}
        >
          <span className={styles.mentorStoryTip} role="tooltip">
            {tip}
          </span>
          <div className={styles.mentorStoryRing}>
            <div className={styles.mentorStoryInner}>
              {/^https?:\/\//.test(mentor.avatar) ? (
                <img src={mentor.avatar} alt={dup ? "" : mentor.name} draggable={false} />
              ) : photo ? (
                <img src={photo} alt={dup ? "" : mentor.name} draggable={false} />
              ) : (
                <img src={academyImg(mentor.avatar)} alt={dup ? "" : mentor.name} draggable={false} />
              )}
            </div>
            {isActive ? (
              <span className={styles.mentorStoryCheck} aria-hidden="true">
                <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2.5 6.2 5 8.5 9.5 3.8" />
                </svg>
              </span>
            ) : null}
          </div>
          <span className={styles.mentorStoryName}>{mentor.name}</span>
          <span className={styles.mentorStoryRole}>{isActive ? activeLabel : badge}</span>
        </button>
      );
    });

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
      </div>
      <div
        className={styles.mentorCarousel}
        onPointerEnter={() => {
          pausedRef.current = true;
        }}
        onPointerLeave={() => {
          pausedRef.current = false;
        }}
        onFocus={() => {
          pausedRef.current = true;
        }}
        onBlur={() => {
          pausedRef.current = false;
        }}
      >
        <div
          ref={viewportRef}
          className={styles.mentorCardViewport}
          data-dragging={dragging || undefined}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div className={styles.mentorStoryTrack}>
            {renderItems(false)}
            {renderItems(true)}
          </div>
        </div>
      </div>
    </>
  );
}
