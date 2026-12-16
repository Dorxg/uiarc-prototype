import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge, type BadgeTone } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { motionTokens } from "@/components/arc/lib/motion-tokens";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  CATALOG,
  COURSE_LEVELS,
  FEATURED,
  HOT_COURSES,
  HERO_POSTER,
  HERO_VIDEO,
  MENTORS,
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
    return CATALOG.filter((course) => course.category === category && course.level === level);
  }, [category, level]);

  const showLevels = category !== "elite";
  // 精英班对齐分享稿产品卡（前三门）；第四门「萌宠」仍保留在数据里但不占目录首屏。
  const eliteCourses = FEATURED.slice(0, 3);

  return (
    <div className={styles.root}>
      <section className={styles.hero} aria-labelledby="academy-title">
        <div className={styles.heroMedia}>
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
          {/* Share `.hero-overlay`: one absolute layer = gradient + copy (not a separate scrim). */}
          <div className={styles.heroOverlay}>
            <div className={styles.heroRow}>
              <div className={styles.heroIntro}>
                <div className={styles.heroKicker} aria-hidden="true">
                  <Laurel className={styles.laurel} />
                  <span className={styles.kickerText}>{copy.heroKicker}</span>
                  <Laurel className={`${styles.laurel} ${styles.laurelFlip}`} />
                </div>
                <p className={styles.heroKickerLabel}>{copy.heroLabel}</p>
                <h1 id="academy-title" className={styles.heroTitle}>
                  {lang === "zh" ? (
                    <>
                      让每一份灵感，
                      <br />
                      都成为被看见的爆款。
                    </>
                  ) : (
                    copy.heroTitle
                  )}
                </h1>
                <p className={styles.heroLead}>{copy.heroLead}</p>
              </div>

              <div className={styles.recruit}>
                <Button
                  className={styles.recruitCta}
                  size="sm"
                  variant="secondary"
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
          </div>
        </div>
      </section>

      <div className={styles.column}>
      <section className={styles.block} aria-labelledby="academy-hot">
        <div className={styles.sectionHead}>
          <h2 id="academy-hot" className={styles.sectionTitle}>
            {copy.hotTitle}
          </h2>
          <button type="button" className={styles.sectionLink}>
            {copy.more}
            <UseAnimIcon name="arrows-chevron-right" size={14} hoverPlay={false} aria-hidden="true" />
          </button>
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
                  <p className={styles.hotPerk}>{copy.hotPerk}</p>
                  <div className={styles.hotFoot}>
                    <p className={styles.hotPrice}>
                      <s>{course.priceWas}</s>
                      <span>{copy.hotPriceMember}</span>
                    </p>
                    <Button
                      className={styles.hotCta}
                      variant="primary"
                      size="sm"
                      onClick={() => navigate("/vip")}
                    >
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
                onClick={() => {
                  setCategory(id);
                  if (id !== "elite") setLevel("qihang");
                }}
              >
                {copy.categories[id]}
              </button>
            ))}
          </div>
          <button type="button" className={styles.sectionLink}>
            {copy.more}
            <UseAnimIcon name="arrows-chevron-right" size={14} hoverPlay={false} aria-hidden="true" />
          </button>
        </div>

        {showLevels ? (
          <div className={styles.levelTabs} role="tablist" aria-label={lang === "zh" ? "课程级别" : "Course level"}>
            {COURSE_LEVELS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={level === item.id}
                className={styles.levelTab}
                data-on={level === item.id || undefined}
                onClick={() => setLevel(item.id)}
              >
                {lang === "zh" ? item.zh : item.en}
              </button>
            ))}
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
                          <Button
                            className={styles.featuredEnroll}
                            variant="secondary"
                            size="md"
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
  return (
    <svg className={className} viewBox="0 0 24 24" width={22} height={22} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2c-2.4 3.2-4.8 5-7.2 6.2 1.5 3.8 3.6 6.6 7.2 9.8 3.6-3.2 5.7-6 7.2-9.8C16.8 7 14.4 5.2 12 2zm0 4.2c1.4 1.6 2.7 2.6 4.1 3.3-.9 2.2-2.2 3.9-4.1 5.8-1.9-1.9-3.2-3.6-4.1-5.8 1.4-.7 2.7-1.7 4.1-3.3z"
      />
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
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(track);
    return () => observer.disconnect();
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
          <h2 id="academy-mentors" className={styles.mentorSectionTitle}>
            {title}
          </h2>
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
          {MENTORS.map((mentor, index) => {
            const lines = topicLines(mentor.topic);
            return (
              <article key={mentor.name} className={styles.mentorCard}>
                <div className={styles.mentorPhoto}>
                  <img src={academyImg(mentor.avatar)} alt="" loading="lazy" />
                </div>
                <span className={styles.mentorIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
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
