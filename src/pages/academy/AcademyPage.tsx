import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge, type BadgeTone } from "@/components/arc/badge/badge";
import { motionTokens } from "@/components/arc/lib/motion-tokens";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  COURSE_PRODUCTS,
  STAGE_CAMPS,
  FEATURED,
  HOT_COURSES,
  mentorPhoto,
  type CourseCategory,
  type FeaturedTone,
  HERO_POSTER,
  HERO_LAUREL,
  HERO_VIDEO,
  RECRUIT_QR,
  academyImg,
  courseHref,
} from "./academyData";
import { COPY, type Lang } from "./academyCopy";
import { CourseCategoryTabs } from "./CourseCategoryTabs";
import { Button } from "@/components/arc/button/button";
import styles from "./AcademyPage.module.css";

const HERO_PARTNERS = [
  {
    id: "vistap",
    name: { zh: "跳跃视界", en: "Vistap" },
    role: { zh: "AIGC 创作平台", en: "AIGC Creation Platform" },
    mark: "brand/uiarc-mark.svg",
  },
  {
    id: "maiya",
    name: { zh: "麦芽传媒", en: "Maiya Media" },
    role: { zh: "全国头部 MCN", en: "Top MCN Partner" },
    mark: "brand/maiya-mark.png",
  },
  {
    id: "netshort",
    name: { zh: "NetShort", en: "NetShort" },
    role: { zh: "海外头部短剧平台", en: "Global Short-Drama" },
    mark: "brand/netshort-mark.png",
  },
] as const;

/** 学院首页：Contest 式 bleed（hero 全宽）+ 1200 栏（热门课程/训练营）；导师团与目录在课程广场. */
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

function PartnerLockup({ lang }: { lang: Lang }) {
  return (
    <ul className={styles.heroLockup}>
      {HERO_PARTNERS.map((partner) => (
        <li key={partner.id} className={styles.brandCol}>
          <img
            className={styles.brandLogo}
            data-brand={partner.id}
            src={`${import.meta.env.BASE_URL}${partner.mark}`}
            alt=""
            aria-hidden="true"
            draggable={false}
          />
          <span className={styles.brandText}>
            <span className={styles.brandName}>{partner.name[lang]}</span>
            <span className={styles.brandRole}>{partner.role[lang]}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}


export function AcademyPage() {
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const [qrOpen, setQrOpen] = useState(false);
  const [category, setCategory] = useState<CourseCategory>("short");

  const eliteCourses = FEATURED.slice(0, 3);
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
                <div className={styles.heroHeading}>
                  <p className={styles.heroSubtitle}>
                    {lang === "zh" ? "跳跃学院" : "Vistap Academy"}
                  </p>
                  <h1 id="academy-title" className={styles.heroTitle}>
                    <Laurel className={`${styles.laurel} ${styles.laurelFlip}`} />
                    <span className={styles.heroTitleText}>
                      {lang === "zh" ? "在这里，从新手成为大师" : "From beginner to master"}
                    </span>
                    <Laurel className={styles.laurel} />
                  </h1>
                </div>

                <div className={styles.heroPartners}>
                  <p className={styles.heroCollab}>
                    <span className={styles.collabLine} aria-hidden="true" />
                    <span>{lang === "zh" ? "联合打造" : "Co-created by"}</span>
                    <span className={styles.collabLine} aria-hidden="true" />
                  </p>
                  <PartnerLockup lang={lang} />
                </div>

                <div className={`dark ${styles.heroCtas}`} data-theme="dark">
                  <Button type="button" variant="primary" size="md" onClick={() => navigate("/academy/courses")}>
                    {lang === "zh" ? "课程广场" : "Course Plaza"}
                  </Button>
                  <Button type="button" variant="secondary" size="md" onClick={() => navigate("/academy/my")}>
                    {lang === "zh" ? "我的课程" : "My Courses"}
                  </Button>
                </div>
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
      <section className={styles.block} aria-label={copy.hotTitle}>
        <ul className={styles.productGrid}>
          {COURSE_PRODUCTS.slice(0, 2).map((product, index) => {
            const href = courseHref("product", index);
            return (
              <li key={product.title} className={styles.productCard}>
                <Link to={href} className={styles.productCover} tabIndex={-1} aria-hidden="true">
                  <img src={academyImg(product.cover)} alt="" loading="lazy" />
                  <span className={styles.productOfficial}>
                    <Laurel className={`${styles.laurel} ${styles.laurelFlip} ${styles.productLaurel}`} />
                    <span>{lang === "zh" ? "跳跃学院 · 官方课程" : "Vistap Academy · Official"}</span>
                    <Laurel className={`${styles.laurel} ${styles.productLaurel}`} />
                  </span>
                  <span className={styles.productBadge}>{product.badge}</span>
                </Link>
                <div className={styles.productBody}>
                  <h3 className={styles.productTitle}>{product.headline.join("")}</h3>
                  <ul className={styles.productPoints}>
                    {product.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <div className={styles.productPriceRow}>
                    <div className={styles.productPriceStack}>
                      <p className={styles.productPrice}>¥{product.priceFrom}</p>
                      <span className={styles.productPriceMeta}>{product.priceMeta}</span>
                    </div>
                    <Button type="button" variant="primary" size="sm" onClick={() => navigate(href)}>
                      <ShoppingBag size={14} aria-hidden="true" />
                      {lang === "zh" ? "立即购买" : "Buy now"}
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={`${styles.block} ${styles.ladderBlock}`} aria-labelledby="academy-ladder">
        <div className={`${styles.sectionHead} ${styles.ladderHead}`}>
          <h2 id="academy-ladder" className={styles.sectionTitle}>
            <Laurel className={`${styles.laurel} ${styles.laurelFlip} ${styles.ladderLaurel}`} />
            <span>{copy.ladderTitle}</span>
            <Laurel className={`${styles.laurel} ${styles.ladderLaurel}`} />
          </h2>
          <p className={styles.ladderSub}>
            {lang === "zh"
              ? "按阶段从入门到进阶，实战带练直通爆款变现"
              : "Stage-by-stage bootcamps from fundamentals to viral production"}
          </p>
        </div>
        <div className={`${styles.sectionHead} ${styles.ladderTabsHead}`}>
          <CourseCategoryTabs
            categories={copy.categories}
            categorySub={copy.categorySub}
            value={category}
            ariaLabel={copy.ladderTitle}
            onSelect={setCategory}
          />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={category}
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
                              <ShoppingBag size={14} aria-hidden="true" />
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
            ) : (
              <ol className={styles.ladderRail} aria-label={copy.pathTitle}>
                {STAGE_CAMPS[category === "drama" ? "drama" : "short"].map((item, index) => {
                  const href = courseHref(item.hrefGroup, item.hrefIndex);
                  return (
                    <li
                      key={item.title}
                      id={`academy-camp-${index}`}
                      className={styles.ladderRailItem}
                    >
                      <div className={styles.ladderRailCard}>
                        <div className={styles.ladderRailStack}>
                          <div className={styles.ladderRailHead}>
                            <span className={styles.ladderRailCopy}>
                              <span className={styles.ladderRailTitleRow}>
                                <span className={styles.ladderRailNum} aria-hidden="true">
                                  {String(index + 1).padStart(2, "0")}
                                </span>
                                <span className={styles.ladderRailTitle}>{item.title}</span>
                                {(() => {
                                  const [duration] = (item.priceMeta ?? "").split("·").map((s) => s.trim());
                                  return duration ? (
                                    <span className={styles.ladderRailDuration}>{duration}</span>
                                  ) : null;
                                })()}
                              </span>
                              <span className={styles.ladderRailDesc}>“{item.desc}”</span>
                            </span>
                          </div>
                          <Link to={href} className={styles.ladderRailCover} tabIndex={-1} aria-hidden="true">
                            <img src={academyImg(item.cover)} alt="" loading="lazy" />
                            <span className={styles.productOfficial}>
                              <Laurel className={`${styles.laurel} ${styles.laurelFlip} ${styles.productLaurel}`} />
                              <span>{lang === "zh" ? "跳跃学院 · 官方训练营" : "Vistap Academy · Official"}</span>
                              <Laurel className={`${styles.laurel} ${styles.productLaurel}`} />
                            </span>
                            <span className={styles.hotSold}>{copy.hotSold(item.sold)}</span>
                          </Link>
                          <div className={styles.ladderRailBody}>
                            <Link to={href} className={styles.ladderRailVideoTitle}>
                              {item.videoTitle}
                            </Link>
                            <p className={styles.ladderRailVideoDesc}>{item.videoDesc}</p>
                          </div>
                        </div>
                        <div className={styles.ladderRailFoot}>
                          {item.price ? (() => {
                            const [, perk] = (item.priceMeta ?? "").split("·").map((s) => s.trim());
                            return (
                              <div className={styles.ladderRailPrice}>
                                <strong>{item.price}</strong>
                                {perk ? <span className={styles.ladderRailPerk}>{perk}</span> : null}
                              </div>
                            );
                          })() : (
                            <p className={styles.ladderRailPrice}>
                              <span>{lang === "zh" ? "价格待定" : "Price to be announced"}</span>
                            </p>
                          )}
                          <Button
                            type="button"
                            variant={item.price ? "primary" : "secondary"}
                            size="sm"
                            onClick={(event) => {
                              event.stopPropagation();
                              navigate(href);
                            }}
                          >
                            {item.price
                              ? lang === "zh" ? "立即购买" : "Buy now"
                              : lang === "zh" ? "了解详情" : "Learn more"}
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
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
