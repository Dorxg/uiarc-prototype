import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { toast } from "@/components/arc/toast/toast";
import * as Popover from "@radix-ui/react-popover";
import { createPortal } from "react-dom";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Accordion } from "@/components/arc/accordion/accordion";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { Breadcrumb } from "@/components/arc/breadcrumb/breadcrumb";
import { Button } from "@/components/arc/button/button";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  CATALOG,
  COURSE_PRODUCTS,
  RELATED,
  academyImg,
  courseHref,
  mentorPhoto,
  pointsCostOf,
  resolveCourse,
  type CourseAccess,
  type CourseDetail,
} from "./academyData";
import { COPY, gateCopy, type Copy, type GateAction, type Lang } from "./academyCopy";
import {
  applyDemoScenario,
  canFreeUnlock,
  detectDemoScenario,
  getAcademyViewer,
  isCourseUnlocked,
  redeemWithPoints,
  spendFreeUnlock,
  unlockQuotaOf,
  unlockRemaining,
  type DemoScenario,
} from "./academyUnlock";
import styles from "./AcademyCoursePage.module.css";

const CREATE_TYPES = [
  { id: "short", icon: "documents-file-pen-line", zh: "短视频", en: "Short video" },
  { id: "drama", icon: "documents-folder", zh: "短剧", en: "Short drama" },
  { id: "comic", icon: "tools-sparkles", zh: "漫剧", en: "Comic drama" },
  { id: "article", icon: "schedule-calendar", zh: "图文", en: "Image & text" },
] as const;

const CONFETTI_COLORS = [
  "var(--warning)",
  "var(--accent)",
  "var(--foreground)",
  "color-mix(in oklab, var(--warning) 55%, white)",
];

const CONFETTI_PIECES = Array.from({ length: 26 }, (_, index) => {
  const angle = (index / 26) * Math.PI * 2 + (index % 2 ? 0.14 : -0.1);
  const distance = 140 + ((index * 53) % 110);
  return {
    dx: `${Math.round(Math.cos(angle) * distance)}px`,
    dy: `${Math.round(Math.sin(angle) * distance - 60)}px`,
    rot: `${((index * 97) % 620) - 310}deg`,
    color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
  };
});

function RedeemConfetti({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 1700);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return createPortal(
    <div className={styles.confetti} aria-hidden="true">
      {CONFETTI_PIECES.map((piece, index) => (
        <span
          key={index}
          className={styles.confettiPiece}
          style={{ "--dx": piece.dx, "--dy": piece.dy, "--rot": piece.rot, background: piece.color } as CSSProperties}
        />
      ))}
    </div>,
    document.body,
  );
}

/** Prefer explicit access; fall back to legacy tag:"member" as Basic membership. */
function courseAccessOf(course: CourseDetail): CourseAccess | undefined {
  if (course.access) return course.access;
  if (course.tag === "member") return { kind: "member", minPlan: "basic" };
  return undefined;
}

// 学院二级页：课程详情（章节目录 / 课程介绍 / 侧栏讲师）。课程由卡片上的 ?c= 参数决定。
export function AcademyCoursePage() {
  const [followedMentors, setFollowedMentors] = useState<string[]>([]);
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const course = useMemo(() => resolveCourse(params.get("c")), [params]);
  const [saved, setSaved] = useState(false);
  const [unlocked, setUnlocked] = useState(() => isCourseUnlocked(course.key));
  const [unlockTick, setUnlockTick] = useState(0);
  const [pointsConfirmOpen, setPointsConfirmOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [previewing, setPreviewing] = useState(true);
  const [previewLeft, setPreviewLeft] = useState(10);
  const [previewEnded, setPreviewEnded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [burst, setBurst] = useState<number | null>(null);
  const endBurst = useCallback(() => setBurst(null), []);
  const celebrate = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setBurst(Date.now());
  };
  const pageRef = useRef<HTMLDivElement>(null);
  const pointsConfirmTitleId = useId();

  // 切换到另一门课（例如点击相关课程）时，回到滚动容器顶部。
  useEffect(() => {
    let scroller: HTMLElement | null = pageRef.current?.parentElement ?? null;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    scroller?.scrollTo({ top: 0 });
  }, [course.key]);

  useEffect(() => {
    setUnlocked(isCourseUnlocked(course.key));
    setPointsConfirmOpen(false);
    setPreviewing(true);
    setPreviewLeft(10);
    setPreviewEnded(false);
  }, [course.key]);

  useEffect(() => {
    if (unlocked || !previewing) return;
    if (previewLeft <= 0) {
      setPreviewing(false);
      setPreviewEnded(true);
      videoRef.current?.pause();
      return;
    }
    const timer = window.setTimeout(() => setPreviewLeft((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [unlocked, previewing, previewLeft]);

  const startPreview = () => {
    setPreviewEnded(false);
    setPreviewLeft(10);
    setPreviewing(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      void videoRef.current.play().catch(() => {});
    }
  };

  const goAcademy = () => navigate("/academy");

  const shareCourse = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: course.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success(copy.shareCopied);
    } catch {
      /* 用户取消分享或剪贴板不可用，保持静默 */
    }
  };

  const { mentor, intro } = course;
  const access = courseAccessOf(course);
  const pointsCost = pointsCostOf(access) ?? 1000;
  const viewer = useMemo(() => {
    void unlockTick;
    const current = getAcademyViewer();
    const quota = unlockRemaining();
    return {
      paid: current.paid,
      plan: current.plan,
      unlockLeft: quota.left,
      unlockTotal: current.paid ? unlockQuotaOf(current.plan) : unlockQuotaOf("pro"),
      eligible: canFreeUnlock(access?.kind === "course" ? access.minPlan : undefined) && access?.kind === "course",
    };
  }, [access, unlockTick]);
  const gate = access && !unlocked ? gateCopy(copy, lang, access, viewer) : null;
  // 面包屑中间一级跟随课程来源：产品卡 / 目录分类 / 精选·进阶·公开。
  const crumbGroup = (() => {
    const dash = course.key.lastIndexOf("-");
    const group = dash >= 0 ? course.key.slice(0, dash) : course.key;
    const index = dash >= 0 ? Number(course.key.slice(dash + 1)) : -1;
    if (group === "product" && Number.isInteger(index) && COURSE_PRODUCTS[index]) {
      return copy.coursesTitle;
    }
    if (group === "catalog" && Number.isInteger(index) && CATALOG[index]) {
      const category = CATALOG[index].category;
      return copy.categories[category] ?? copy.plazaTitle;
    }
    if (group === "featured") return copy.tabs.featured;
    if (group === "advanced") return copy.tabs.advanced;
    if (group === "activity") return copy.activitiesTitle;
    if (group === "related" || group === "open") return copy.plazaTitle;
    return copy.crumbOpen;
  })();
  const hasIntro = Boolean(intro.lead || intro.learn?.length || intro.audience?.length || intro.requirement);
  const hasMeta = course.lessons !== undefined || course.learners !== undefined || course.rating !== undefined;
  const showOffer = Boolean((access && !unlocked) || course.key.startsWith("open-"));
  const hasSide = showOffer || Boolean(mentor) || course.chapters.length > 0;

  const confirmPointsRedeem = () => {
    redeemWithPoints(course.key);
    setUnlocked(true);
    setUnlockTick((n) => n + 1);
    setPointsConfirmOpen(false);
    toast.success(copy.tipUnlockPointsCost(pointsCost));
    celebrate();
  };

  const runGateAction = (action: GateAction) => {
    if (action === "vip") {
      navigate("/vip");
      return;
    }
    if (action === "points") {
      setPointsConfirmOpen(true);
      return;
    }
    if (!access || access.kind !== "course") return;
    const ok = spendFreeUnlock(course.key, access.minPlan);
    if (!ok) {
      toast.error(copy.tipUnlockExhausted);
      setUnlockTick((n) => n + 1);
      return;
    }
    setUnlocked(true);
    setUnlockTick((n) => n + 1);
    toast.success(copy.tipUnlockCourse);
    celebrate();
  };

  useEffect(() => {
    if (!pointsConfirmOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setPointsConfirmOpen(false);
      }
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey, true);
    };
  }, [pointsConfirmOpen]);

  const demoMinPlan = access?.kind === "course" ? access.minPlan ?? "basic" : access?.kind === "member" ? access.minPlan : "basic";
  const demoValue = useMemo(() => {
    void unlockTick;
    return detectDemoScenario(course.key, demoMinPlan);
  }, [course.key, demoMinPlan, unlockTick]);
  const demoOptions = useMemo(
    () => [
      { value: "guest", label: copy.demoGuest },
      { value: "free-unlock", label: copy.demoFreeUnlock },
      { value: "exhausted", label: copy.demoExhausted },
      { value: "unlocked", label: copy.demoUnlocked },
    ],
    [copy],
  );
  const onDemoChange = (value: string) => {
    applyDemoScenario(course.key, value as DemoScenario, demoMinPlan);
    setUnlocked(isCourseUnlocked(course.key));
    setUnlockTick((n) => n + 1);
  };

  return (
    <div ref={pageRef} className={styles.page}>
      <div className={styles.topRow}>
        <div className={styles.topBar}>
          <button type="button" className={styles.backLink} onClick={goAcademy}>
            <UseAnimIcon name="arrows-arrow-left" size={16} hoverPlay={false} aria-hidden="true" />
            {copy.back}
          </button>
          {access ? (
            <SegmentedControl
              className={styles.demoSwitch}
              size="sm"
              label={copy.demoLabel}
              options={demoOptions}
              value={demoValue}
              onValueChange={onDemoChange}
            />
          ) : null}
        </div>
        <Breadcrumb
          ariaLabel={copy.crumbHome}
          items={[
            { label: copy.crumbHome, onClick: goAcademy },
            { label: crumbGroup, onClick: () => navigate("/academy/courses") },
            { label: course.title },
          ]}
        />
      </div>

      <div className={hasSide ? styles.layout : `${styles.layout} ${styles.layoutSolo}`}>
        <div className={styles.main}>
          <header className={styles.hero}>
            <div className={styles.cover}>
              {course.preview ? (
                <video
                  ref={videoRef}
                  src={course.preview}
                  poster={academyImg(course.cover)}
                  muted
                  loop
                  playsInline
                  autoPlay
                  preload="metadata"
                />
              ) : (
                <img src={academyImg(course.cover)} alt="" />
              )}
              {gate && !previewing ? (
                <div className={styles.memberGate} role="group" aria-label={gate.title}>
                  <span className={styles.memberGateIcon} aria-hidden="true">
                    <UseAnimIcon name="identity-lock" size={22} hoverPlay={false} />
                  </span>
                  <p className={styles.memberGateTitle}>
                    {previewEnded ? (lang === "zh" ? "10 秒试看已结束" : "10s preview ended") : gate.title}
                  </p>
                  <p className={styles.memberGateLead}>{gate.lead}</p>
                  <div className={styles.memberGateActions} data-count={gate.buttons.length + 1}>
                    <Button
                      size="md"
                      variant="secondary"
                      className={styles.memberGateSecondary}
                      onClick={startPreview}
                    >
                      <UseAnimIcon name="playback-play" size={14} hoverPlay={false} aria-hidden="true" />
                      {previewEnded
                        ? lang === "zh"
                          ? "重新试看 10s"
                          : "Replay 10s"
                        : lang === "zh"
                          ? "试看 10s"
                          : "Preview 10s"}
                    </Button>
                    {gate.buttons.map((button) => (
                      <Button
                        key={button.action}
                        size="md"
                        variant={button.variant === "primary" ? "primary" : "secondary"}
                        className={button.variant === "secondary" ? styles.memberGateSecondary : undefined}
                        onClick={() => runGateAction(button.action)}
                      >
                        {button.label}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : gate && previewing ? (
                <div className={styles.previewBar} role="status" aria-live="polite">
                  <span className={styles.previewDot} aria-hidden="true" />
                  <span className={styles.previewText}>
                    {lang === "zh" ? `免费试看中 · 剩余 ${previewLeft}s` : `Free preview · ${previewLeft}s left`}
                  </span>
                  <span className={styles.previewTrack} aria-hidden="true">
                    <span className={styles.previewFill} style={{ width: `${((10 - previewLeft) / 10) * 100}%` }} />
                  </span>
                  <button
                    type="button"
                    className={styles.previewUnlock}
                    onClick={() => {
                      setPreviewing(false);
                      runGateAction(gate.buttons[0].action);
                    }}
                  >
                    {gate.buttons[0].label}
                  </button>
                </div>
              ) : (
                <button type="button" className={styles.play} aria-label={copy.play} onClick={() => toast(copy.tipPlay)}>
                  <span className={styles.playDisc}>
                    <UseAnimIcon name="playback-play" size={22} hoverPlay={false} aria-hidden="true" />
                  </span>
                </button>
              )}
            </div>

            <div className={styles.heroInfo}>
              {course.tag || course.draft || hasMeta || gate ? (
                <div className={styles.badgeRow}>
                  <div className={styles.tagGroup}>
                    {course.draft ? (
                      <Badge tone="neutral" pill>
                        {copy.draftBadge}
                      </Badge>
                    ) : null}
                    {course.tag === "free" ? (
                      <Badge tone="info" pill>
                        {copy.freeOpen}
                      </Badge>
                    ) : gate ? (
                      <Badge tone="warning" pill>
                        {gate.badge}
                      </Badge>
                    ) : null}
                  </div>
                  {hasMeta ? (
                    <ul className={styles.meta}>
                      {course.lessons !== undefined ? (
                        <li>
                          <UseAnimIcon name="schedule-clock" size={15} hoverPlay={false} aria-hidden="true" />
                          {course.hours !== undefined ? copy.lessonsMeta(course.lessons, course.hours) : copy.lessonsOnly(course.lessons)}
                        </li>
                      ) : null}
                      {course.learners !== undefined ? (
                        <li>
                          <UseAnimIcon name="identity-users" size={15} hoverPlay={false} aria-hidden="true" />
                          {copy.learnedMeta(course.learners)}
                        </li>
                      ) : null}
                      {course.rating !== undefined ? (
                        <li>
                          <UseAnimIcon name="tools-star" size={15} hoverPlay={false} aria-hidden="true" />
                          {copy.ratingMeta(course.rating)}
                        </li>
                      ) : null}
                    </ul>
                  ) : null}
                </div>
              ) : null}

              <h1 className={styles.title}>{course.title}</h1>

              <div className={styles.authorRow}>
                {mentor ? (
                  <div className={styles.mentorRow}>
                    {mentorPhoto(mentor.name) ? (
                      <img className={styles.mentorFace} src={mentorPhoto(mentor.name)} alt="" />
                    ) : (
                      <Avatar name={mentor.name} src={mentor.avatar ? academyImg(mentor.avatar) : undefined} size="md" />
                    )}
                    <span className={styles.mentorText}>
                      <span className={styles.mentorName}>{mentor.name}</span>
                      {mentor.role ? <span className={styles.mentorRole}>{mentor.role}</span> : null}
                    </span>
                  </div>
                ) : (
                  <span />
                )}
                <div className={styles.actions}>
                  <Popover.Root open={createOpen} onOpenChange={setCreateOpen}>
                    <Popover.Trigger asChild>
                      <Button size="md" variant="primary" aria-haspopup="menu" aria-expanded={createOpen}>
                        <UseAnimIcon name="documents-file-pen-line" size={16} hoverPlay={false} aria-hidden="true" />
                        {lang === "zh" ? "去创作" : "Create"}
                      </Button>
                    </Popover.Trigger>
                    <Popover.Portal>
                      <Popover.Content className={styles.createMenu} role="menu" align="end" sideOffset={8}>
                        {CREATE_TYPES.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            role="menuitem"
                            className={styles.createItem}
                            onClick={() => {
                              setCreateOpen(false);
                              toast(
                                lang === "zh"
                                  ? `已选择「${item.zh}」，即将进入创作（原型演示）`
                                  : `Selected ${item.en}, opening editor (prototype)`,
                              );
                            }}
                          >
                            <UseAnimIcon name={item.icon} size={16} hoverPlay={false} aria-hidden="true" />
                            <span>{lang === "zh" ? item.zh : item.en}</span>
                          </button>
                        ))}
                      </Popover.Content>
                    </Popover.Portal>
                  </Popover.Root>
                  <Button
                    size="md"
                    variant="secondary"
                    className={styles.heroAction}
                    aria-label={saved ? copy.saved : copy.save}
                    title={saved ? copy.saved : copy.save}
                    aria-pressed={saved}
                    onClick={() => setSaved((value) => !value)}
                  >
                    <UseAnimIcon name="documents-book-bookmark" size={16} hoverPlay={false} aria-hidden="true" />
                  </Button>
                  <Button
                    size="md"
                    variant="secondary"
                    className={styles.heroAction}
                    aria-label={copy.share}
                    title={copy.share}
                    onClick={shareCourse}
                  >
                    <UseAnimIcon name="tools-share" size={16} hoverPlay={false} aria-hidden="true" />
                  </Button>
                </div>
              </div>

              {course.desc ? <ClampedText text={course.desc} more={copy.readMore} less={copy.readLess} /> : null}
            </div>
          </header>

          {hasIntro ? <Intro copy={copy} intro={intro} /> : null}
        </div>

        {hasSide ? (
          <aside className={styles.side} aria-label={copy.tabChapters}>
            {showOffer ? <CourseOffer copy={copy} lessonCount={course.lessons ?? 11} onJoin={() => navigate("/vip")} /> : null}
            {mentor ? (
              <section className={`${styles.sideBlock} ${styles.sideCard}`} aria-label={copy.sideMentor}>
                <div className={styles.sideMentor}>
                  {mentorPhoto(mentor.name) ? (
                    <img className={styles.mentorFace} data-size="lg" src={mentorPhoto(mentor.name)} alt="" />
                  ) : (
                    <Avatar name={mentor.name} src={mentor.avatar ? academyImg(mentor.avatar) : undefined} size="lg" />
                  )}
                  <div>
                    <p className={styles.mentorName}>{mentor.name}</p>
                    {mentor.role ? <p className={styles.mentorRole}>{mentor.role.split(" · ")[0]}</p> : null}
                  </div>
                  <Button
                    type="button"
                    variant={followedMentors.includes(mentor.name) ? "secondary" : "primary"}
                    size="sm"
                    className={styles.sideFollow}
                    aria-pressed={followedMentors.includes(mentor.name)}
                    aria-label={`${copy.follow} ${mentor.name}`}
                    onClick={() =>
                      setFollowedMentors((names) =>
                        names.includes(mentor.name) ? names.filter((name) => name !== mentor.name) : [...names, mentor.name],
                      )
                    }
                  >
                    {followedMentors.includes(mentor.name) ? copy.following : copy.follow}
                  </Button>
                </div>
                {mentor.bio ? <p className={styles.sideBio}>{mentor.bio}</p> : null}
              </section>
            ) : null}
            {course.chapters.length > 0 ? (
              <div className={styles.sidePanel}>
                <section className={styles.sideBlock}>
                  <h2 className={styles.sideTitle}>{copy.tabChapters}</h2>
                  <Chapters copy={copy} course={course} />
                </section>
              </div>
            ) : null}
            {course.learners !== undefined ? (
              <section className={`${styles.sideBlock} ${styles.sideCard}`} aria-label={copy.sideInfo}>
                <h2 className={styles.sideTitle}>{copy.sideInfo}</h2>
                <ul className={styles.sideList}>
                  <li>
                    <UseAnimIcon name="indicators-circle-user" size={16} hoverPlay={false} aria-hidden="true" />
                    {copy.learnedMeta(course.learners)}
                  </li>
                </ul>
              </section>
            ) : null}
            <section className={`${styles.sideBlock} ${styles.sideCard}`} aria-label={copy.sideIncludes}>
              <h2 className={styles.sideTitle}>{copy.sideIncludes}</h2>
              <ul className={styles.sideList}>
                <li>
                  <span className={styles.includeCheck} aria-hidden="true">
                    <UseAnimIcon name="indicators-check" size={12} hoverPlay={false} />
                  </span>
                  {copy.sideIncludesMethod}
                </li>
              </ul>
            </section>
          </aside>
        ) : null}
      </div>

      <section aria-labelledby="academy-related">
        <div className={styles.relatedHead}>
          <h2 id="academy-related" className={styles.relatedTitle}>
            {copy.related}
          </h2>
          <Button variant="secondary" size="sm" className={styles.relatedMore} onClick={goAcademy}>
            {copy.more}
            <UseAnimIcon name="arrows-chevron-right" size={14} hoverPlay={false} aria-hidden="true" />
          </Button>
        </div>
        <ul className={styles.related}>
          {RELATED.map((item, index) => (
            <li key={item.title}>
              <Link to={courseHref("related", index)} className={styles.relatedCard}>
                <span className={styles.relatedCover}>
                  <img src={academyImg(item.cover)} alt="" loading="lazy" />
                </span>
                <span className={styles.relatedBody}>
                  <span className={styles.relatedName}>{item.title}</span>
                  <span className={styles.relatedMeta}>
                    <span className={styles.relatedAvatar}>
                      {mentorPhoto(item.mentor) ? (
                        <img className={styles.mentorFace} data-size="sm" src={mentorPhoto(item.mentor)} alt="" />
                      ) : (
                        <Avatar name={item.mentor} src={academyImg(item.avatar)} size="sm" />
                      )}
                    </span>
                    <span className={styles.relatedMentor}>{item.mentor}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {burst !== null ? <RedeemConfetti key={burst} onDone={endBurst} /> : null}

      {pointsConfirmOpen
        ? createPortal(
            <div
              className={styles.confirmScrim}
              role="presentation"
              onClick={() => setPointsConfirmOpen(false)}
            >
              <div
                className={styles.confirmDialog}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={pointsConfirmTitleId}
                onClick={(event) => event.stopPropagation()}
              >
                <h2 id={pointsConfirmTitleId} className={styles.confirmTitle}>
                  {copy.pointsConfirmTitle}
                </h2>
                <p className={styles.confirmHint}>{copy.pointsConfirmHint(pointsCost)}</p>
                <p className={styles.confirmCourse}>{course.title}</p>
                <div className={styles.confirmActions}>
                  <Button type="button" variant="secondary" size="sm" onClick={() => setPointsConfirmOpen(false)}>
                    {copy.pointsConfirmCancel}
                  </Button>
                  <Button type="button" variant="primary" size="sm" autoFocus onClick={confirmPointsRedeem}>
                    {copy.pointsConfirmOk}
                  </Button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

// 简介超过两行时折叠，并提供“查看更多 / 收起”。
function ClampedText({ text, more, less }: { text: string; more: string; less: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      if (expanded) return;
      setOverflowing(el.scrollHeight > el.clientHeight + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded, text]);

  return (
    <div className={styles.descBlock}>
      <p ref={ref} className={`${styles.desc} ${expanded ? "" : styles.descClamped}`}>
        {text}
      </p>
      {overflowing || expanded ? (
        <button type="button" className={styles.moreLink} aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
          {expanded ? less : more}
        </button>
      ) : null}
    </div>
  );
}

function Chapters({ copy, course }: { copy: Copy; course: CourseDetail }) {
  return (
    <Accordion
      items={course.chapters.map((chapter, index) => ({
        title: (
          <span className={styles.chapterTitle}>
            <span className={styles.chapterNum}>{String(index + 1).padStart(2, "0")}</span>
            <span className={styles.chapterName}>{chapter.title}</span>
            <span className={styles.chapterCount}>{copy.chapterCount(chapter.lessons.length)}</span>
          </span>
        ),
        content: (
          <ul className={styles.lessons}>
            {chapter.lessons.map((lesson) => (
              <li key={lesson.title} className={styles.lesson}>
                <span className={styles.lessonName}>{lesson.title}</span>
                <span className={styles.lessonMeta}>
                  {lesson.free ? (
                    <span className={styles.lessonFree}>{copy.free}</span>
                  ) : (
                    <UseAnimIcon name="identity-lock" size={14} hoverPlay={false} aria-label={copy.locked} />
                  )}
                  <span>{lesson.duration}</span>
                </span>
              </li>
            ))}
          </ul>
        ),
      }))}
    />
  );
}

const OFFER_PLANS = [
  { id: "pro", price: "¥229", points: "4,600", recommended: true },
  { id: "max", price: "¥499", points: "11,700", recommended: false },
] as const;

function CourseOffer({
  copy,
  lessonCount,
  onJoin,
}: {
  copy: Copy;
  lessonCount: number;
  onJoin: () => void;
}) {
  const [planId, setPlanId] = useState<(typeof OFFER_PLANS)[number]["id"]>("pro");
  const planName = (id: (typeof OFFER_PLANS)[number]["id"]) => (id === "pro" ? copy.offerPlanPro : copy.offerPlanMax);

  return (
    <section className={styles.offerCard} aria-label={copy.offerTitle}>
      <h2 className={styles.offerTitle}>{copy.offerTitle}</h2>
      <div className={styles.offerPlans} role="radiogroup" aria-label={copy.offerTitle}>
        {OFFER_PLANS.map((plan) => {
          const selected = planId === plan.id;
          const name = planName(plan.id);
          return (
            <button
              key={plan.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={styles.offerPlan}
              data-on={selected || undefined}
              data-featured={plan.recommended || undefined}
              onClick={() => setPlanId(plan.id)}
            >
              {plan.recommended ? <span className={styles.offerBadge}>{copy.offerRecommended}</span> : null}
              <span className={styles.offerPlanBody}>
                <span className={styles.offerPlanMain}>
                  <span className={styles.offerPlanName}>{copy.offerPlanPlus(name, plan.points)}</span>
                  <span className={styles.offerPlanLead}>{copy.offerPlanLead(name, plan.points)}</span>
                </span>
                <span className={styles.offerPrice}>{plan.price}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className={styles.offerPerks}>
        <h3 className={styles.offerPerksTitle}>
          <UseAnimIcon name="money-gift" size={14} hoverPlay={false} aria-hidden="true" />
          {copy.offerPerksTitle}
        </h3>
        <ul className={styles.offerPerkList}>
          {[
            copy.offerPerkLessons(lessonCount),
            copy.offerPerkCanvas,
            copy.offerPerkForever,
            copy.offerPerkInstant,
            copy.offerPerkPoints,
          ].map((item) => (
            <li key={item}>
              <span className={styles.includeCheck} aria-hidden="true">
                <UseAnimIcon name="indicators-check" size={12} hoverPlay={false} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <Button className={styles.offerCta} variant="primary" size="md" onClick={onJoin}>
        {copy.offerCta}
      </Button>
      <p className={styles.offerNote}>{copy.offerNote}</p>
    </section>
  );
}

function Intro({ copy, intro }: { copy: Copy; intro: CourseDetail["intro"] }) {
  return (
    <div className={styles.intro}>
      <h2 className={styles.introTitle}>{copy.tabIntro}</h2>
      {intro.lead ? <p>{intro.lead}</p> : null}
      {intro.learn?.length ? (
        <>
          <h2>{copy.introLearn}</h2>
          <ul>
            {intro.learn.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      ) : null}
      {intro.audience?.length ? (
        <>
          <h2>{copy.introAudience}</h2>
          <ul>
            {intro.audience.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      ) : null}
      {intro.requirement ? (
        <>
          <h2>{copy.introRequirement}</h2>
          <p>{intro.requirement}</p>
        </>
      ) : null}
    </div>
  );
}
