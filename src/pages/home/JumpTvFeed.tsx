import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import FloatingNavbar from "@/ApexUI-Kit/FloatingNavbar/FloatingNavbar";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Icon } from "@/components/Icon";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  ADVANCED_COURSES,
  FEATURED,
  OPEN_COURSES,
  academyImg,
  courseHref,
} from "@/pages/academy/academyData";
import {
  CONTESTS,
  CONTEST_POSTERS,
  contestRulesHref,
  type ContestStatus,
} from "@/pages/contest/contestData";
import { COPY as CONTEST_COPY, timingOf } from "@/pages/contest/ContestPage";
import {
  CREATOR_BADGES,
  DEFAULT_CREATE_KIND,
  FEED_ITEMS,
  type CreateKind,
  type CreatorBadge,
} from "./home-data";
import { FeedAvatarBadge } from "./FeedAvatarBadge";
import {
  ORDER_FILTERS,
  ORDER_ITEMS,
  ORDER_REGIONS,
  ORDER_STATUSES,
  type OrderItem,
} from "./order-plaza-data";
import {
  FEED_PRIMARIES,
  initialPrimaryFromKind,
  syncsCreateKind,
  type FeedPrimaryId,
  FEED_GROUPS,
} from "./feed-primaries";
import { Button, ButtonLink } from "@/components/arc/button/button";
import styles from "./HomePage.module.css";

/** 创作者 switch and the creators strip are hidden for now; flip to true to bring both back. */
const CREATORS_ENABLED = false;

/** Boards listed in the home feed tab bar: 跳跃精选 + 学院课程. */
const VISIBLE_FEED_TABS: readonly FeedPrimaryId[] = ["canvas", "academy"];

const CONTEST_STATUS_FILTER: Record<ContestStatus, string> = {
  live: "进行中",
  upcoming: "即将开始",
  ended: "已结束",
};

type AcademyBoardItem = {
  key: string;
  title: string;
  mentor: string;
  cover: string;
  learners: number;
  href: string;
  chip: string;
  badge?: string;
};

const ACADEMY_BOARD_ITEMS: AcademyBoardItem[] = [
  ...FEATURED.map((course, index) => ({
    key: `featured-${index}`,
    title: course.title,
    mentor: course.author,
    cover: course.cover,
    learners: course.learners,
    href: courseHref("featured", index),
    chip: "大师精选课",
    badge: course.badge,
  })),
  ...OPEN_COURSES.map((course, index) => ({
    key: `open-${index}`,
    title: course.title,
    mentor: course.mentor,
    cover: course.cover,
    learners: course.learners,
    href: courseHref("open", index),
    chip: "大师公开课",
  })),
  ...ADVANCED_COURSES.map((course, index) => ({
    key: `advanced-${index}`,
    title: course.title,
    mentor: course.mentor,
    cover: course.cover,
    learners: course.learners,
    href: courseHref("advanced", index),
    chip: "大师进阶课",
  })),
];

type JumpTvFeedProps = {
  kind?: CreateKind;
  /** Keep create-head tabs in sync when feed primary changes. */
  onKindChange?: (kind: CreateKind) => void;
};

type FeedItem = (typeof FEED_ITEMS)[number];

function useDocumentTheme(): "dark" | "light" {
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    typeof document !== "undefined" && document.documentElement.dataset.theme === "light"
      ? "light"
      : "dark",
  );

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.dataset.theme === "light" ? "light" : "dark");
    read();
    const obs = new MutationObserver(read);
    obs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  return theme;
}

/**
 * Image with a shimmer skeleton underneath. The skeleton fades out once the
 * image has decoded; already-cached images skip the skeleton entirely.
 */
function LoadImage({
  src,
  alt,
  className,
  wrapClassName,
}: {
  src: string;
  alt: string;
  className?: string;
  wrapClassName?: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, [src]);

  return (
    <span className={`${styles.imgLoad} ${wrapClassName ?? ""}`} data-loaded={loaded || undefined}>
      <img
        ref={ref}
        className={className}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </span>
  );
}

/**
 * Muted looping preview on top of the poster. It only plays while the card is
 * hovered or keyboard-focused: the source is attached on first activation (so
 * nothing streams for cards nobody touches) and playback pauses on leave,
 * returning the poster as the visible frame.
 */
function CardVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [armed, setArmed] = useState(false);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  // Listen on the enclosing card so hovering the text area also previews.
  useEffect(() => {
    const card = ref.current?.closest("article");
    if (!card) return;
    const on = () => {
      setArmed(true);
      setActive(true);
    };
    const off = () => setActive(false);
    card.addEventListener("pointerenter", on);
    card.addEventListener("pointerleave", off);
    card.addEventListener("focusin", on);
    card.addEventListener("focusout", off);
    return () => {
      card.removeEventListener("pointerenter", on);
      card.removeEventListener("pointerleave", off);
      card.removeEventListener("focusin", on);
      card.removeEventListener("focusout", off);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !armed) return;
    if (active) {
      el.play().catch(() => undefined);
    } else {
      el.pause();
      setReady(false);
    }
  }, [armed, active]);

  return (
    <video
      ref={ref}
      className={styles.coverVideo}
      data-ready={ready || undefined}
      src={armed ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      tabIndex={-1}
      aria-hidden="true"
      onPlaying={() => setReady(true)}
    />
  );
}

type FeedViewerCopy = {
  detailClose: string;
  detailBack: string;
  detailShare: string;
  detailLikes: string;
  detailRemakeHint: string;
  shootSame: string;
  remake: string;
  like: string;
  unlike: string;
  swipeHint: string;
  chip: Record<string, string>;
  badge: Record<string, string>;
};

const SWIPE_HINT_KEY = "vistap-feed-swipe-hint-seen";

/** The toggle appears only when the collapsed description is actually clipped. */
function ViewerHint({ text, active }: { text: string; active: boolean }) {
  const textRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clipped, setClipped] = useState(false);

  useEffect(() => {
    if (!active) setExpanded(false);
  }, [active]);

  useLayoutEffect(() => {
    const node = textRef.current;
    if (!node || expanded) return;
    const measure = () => setClipped(node.scrollHeight > node.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [expanded, text]);

  return (
    <div className={styles.viewerHintWrap}>
      <p ref={textRef} className={styles.viewerHint} data-expanded={expanded || undefined}>
        {text}
      </p>
      {clipped ? (
        <button
          type="button"
          className={styles.viewerHintToggle}
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? "收起" : "展开"}
        </button>
      ) : null}
    </div>
  );
}

/** Full-screen vertical snap viewer: swipe or arrow keys to move between feed videos. */
function FeedViewer({
  items,
  startIndex,
  liked,
  likeBump,
  playsFormat,
  h,
  onClose,
  onToggleLike,
}: {
  items: readonly FeedItem[];
  startIndex: number;
  liked: ReadonlySet<string>;
  likeBump: Readonly<Record<string, number>>;
  playsFormat: Intl.NumberFormat;
  h: FeedViewerCopy;
  onClose: () => void;
  onToggleLike: (title: string) => void;
}) {
  const navigate = useNavigate();
  const shellRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef(new Map<number, HTMLVideoElement>());
  const dismissRef = useRef<{
    id: number | null;
    startX: number;
    startY: number;
    axis: null | "x" | "y";
    x: number;
  }>({ id: null, startX: 0, startY: 0, axis: null, x: 0 });
  const [active, setActive] = useState(startIndex);
  const [dismissX, setDismissX] = useState(0);
  const [dismissDrag, setDismissDrag] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const reducedMotion = useReducedMotion();
  const [showSwipeHint, setShowSwipeHint] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(SWIPE_HINT_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const activeItem = items[active] ?? items[startIndex] ?? items[0];

  const resetDismiss = () => {
    dismissRef.current = { id: null, startX: 0, startY: 0, axis: null, x: 0 };
    setDismissDrag(false);
    setDismissX(0);
  };

  const onDismissPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion || dismissing || event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest("a, button")) return;
    dismissRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
      x: 0,
    };
  };

  const onDismissPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = dismissRef.current;
    if (state.id !== event.pointerId || dismissing) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (!state.axis) {
      if (Math.hypot(dx, dy) < 10) return;
      // Prefer vertical feed scroll unless the gesture is clearly horizontal.
      state.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y";
      if (state.axis === "x") {
        setDismissDrag(true);
        shellRef.current?.setPointerCapture(event.pointerId);
      }
    }
    if (state.axis !== "x") return;
    const x = Math.max(0, dx);
    state.x = x;
    setDismissX(x);
  };

  const onDismissPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = dismissRef.current;
    if (state.id !== event.pointerId) return;
    const shouldClose = state.axis === "x" && state.x > 96;
    if (shouldClose) {
      setDismissDrag(false);
      setDismissing(true);
      setDismissX(typeof window !== "undefined" ? window.innerWidth : 480);
      window.setTimeout(() => onClose(), reducedMotion ? 0 : 180);
      return;
    }
    resetDismiss();
  };

  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const thumb = railRef.current?.children[active] as HTMLElement | undefined;
    thumb?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [active]);

  const jumpToSlide = (index: number) => {
    const slide = trackRef.current?.children[index] as HTMLElement | undefined;
    slide?.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" });
    setActive(index);
  };

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[startIndex] as HTMLElement | undefined;
    slide?.scrollIntoView({ block: "start" });
    setActive(startIndex);
  }, [startIndex, items]);

  useEffect(() => {
    if (!showSwipeHint) return undefined;
    const hide = () => {
      setShowSwipeHint(false);
      try {
        window.localStorage.setItem(SWIPE_HINT_KEY, "1");
      } catch {
        /* ignore quota */
      }
    };
    const timer = window.setTimeout(hide, 2800);
    const track = trackRef.current;
    track?.addEventListener("scroll", hide, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      track?.removeEventListener("scroll", hide);
    };
  }, [showSwipeHint]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = [...track.querySelectorAll<HTMLElement>("[data-feed-slide]")];
    const io = new IntersectionObserver(
      (entries) => {
        let best: { ratio: number; index: number } | null = null;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.feedSlide);
          if (!Number.isFinite(index)) continue;
          if (!best || entry.intersectionRatio > best.ratio) {
            best = { ratio: entry.intersectionRatio, index };
          }
        }
        if (best && best.ratio >= 0.55) setActive(best.index);
      },
      { root: track, threshold: [0.55, 0.75, 1] },
    );
    for (const slide of slides) io.observe(slide);
    return () => io.disconnect();
  }, [items]);

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (index === active) {
        void video.play().catch(() => undefined);
      } else {
        video.pause();
        try {
          video.currentTime = 0;
        } catch {
          /* ignore seek errors on unloaded media */
        }
      }
    });
  }, [active]);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(items.length - 1, next));
    const slide = trackRef.current?.children[clamped] as HTMLElement | undefined;
    slide?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        goTo(active + 1);
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        goTo(active - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, items.length, onClose]);

  if (!activeItem) return null;

  const dismissStyle: CSSProperties | undefined =
    dismissX > 0 || dismissing || dismissDrag
      ? {
          transform: `translate3d(${dismissX}px, 0, 0)`,
          opacity: Math.max(0.28, 1 - dismissX / 420),
          transition: dismissDrag ? "none" : "transform 180ms ease, opacity 180ms ease",
        }
      : undefined;

  return createPortal(
    <div className={styles.viewerBackdrop} onClick={onClose}>
    <div
      ref={shellRef}
      className={styles.viewer}
      role="dialog"
      aria-modal="true"
      aria-labelledby="feed-detail-title"
      style={dismissStyle}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={onDismissPointerDown}
      onPointerMove={onDismissPointerMove}
      onPointerUp={onDismissPointerEnd}
      onPointerCancel={onDismissPointerEnd}
    >
      <div className={styles.viewerStage}>
      <Button
        type="button"
        variant="secondary"
        size="md"
        className={styles.viewerClose}
        aria-label={h.detailBack}
        onClick={onClose}
      >
        <Icon name="arrows-chevron-left" size={20} aria-hidden="true" />
      </Button>
      <div
        ref={trackRef}
        className={styles.viewerTrack}
        style={dismissX > 0 ? { overflow: "hidden", touchAction: "none" } : undefined}
      >
        {items.map((item, index) => {
          const actionLabel = item.action === "拍同款" ? h.shootSame : h.remake;
          const likedOn = liked.has(item.title);
          const likeCount = item.like + (likedOn ? 1 : 0);
          const bump = likeBump[item.title] ?? 0;
          return (
            <article
              key={item.title}
              className={styles.viewerSlide}
              data-feed-slide={index}
              data-active={index === active || undefined}
              aria-hidden={index === active ? undefined : true}
            >
              <video
                ref={(node) => {
                  if (node) videoRefs.current.set(index, node);
                  else videoRefs.current.delete(index);
                }}
                className={styles.viewerVideo}
                src={item.video}
                poster={item.art}
                playsInline
                muted
                loop
                preload={Math.abs(index - active) <= 1 ? "auto" : "metadata"}
              />
              <div className={styles.viewerScrim} aria-hidden="true" />
              <div className={styles.viewerDock}>
                <div className={styles.viewerBody}>
                  <h2
                    id={index === active ? "feed-detail-title" : undefined}
                    className={styles.viewerTitle}
                  >
                    {item.title}
                  </h2>
                  <div className={styles.viewerHead}>
                    <div className={styles.cardAvatarWrap}>
                      <LoadImage
                        className={styles.cardAvatar}
                        wrapClassName={styles.avatarLoad}
                        src={item.avatar}
                        alt=""
                      />
                      {item.badge ? (
                        <FeedAvatarBadge className={styles.creatorBadge} title={h.badge[item.badge]} />
                      ) : null}
                    </div>
                    <p className={styles.viewerMeta}>
                      <span>{item.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{h.chip[item.chip] ?? item.chip}</span>
                    </p>
                  </div>
                  <ViewerHint text={h.detailRemakeHint} active={index === active} />
                </div>
                <div className={styles.viewerRight}>
                  <ul className={styles.viewerStats} aria-label={`${h.detailLikes} / ${h.detailShare}`}>
                    <li>
                      <Button
                        type="button"
                        variant="secondary"
                        size="lg"
                        className={styles.viewerGlassBtn}
                        aria-pressed={likedOn}
                        aria-label={`${likedOn ? h.unlike : h.like} · ${item.title}`}
                        onClick={() => onToggleLike(item.title)}
                      >
                        <span
                          key={bump}
                          className={styles.viewerLikeHeart}
                          data-bump={bump > 0 || undefined}
                          aria-hidden="true"
                        >
                          <Icon name="tools-heart" size={18} />
                        </span>
                        <span className={styles.viewerLikeCount}>
                          {playsFormat.format(likeCount)}
                        </span>
                      </Button>
                    </li>
                    <li>
                      <Button
                        type="button"
                        variant="secondary"
                        size="lg"
                        className={styles.viewerGlassIconBtn}
                        aria-label={`${h.detailShare} · ${item.title}`}
                        title={h.detailShare}
                      >
                        <Icon name="tools-share" size={18} aria-hidden="true" />
                      </Button>
                    </li>
                  </ul>
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    className={styles.viewerPrimary}
                    onClick={() => {
                      onClose();
                      navigate(item.href);
                    }}
                  >
                    {actionLabel}
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {items.length > 1 ? (
          <p className={styles.viewerHintSwipe} aria-hidden="true">
            {active + 1} / {items.length}
          </p>
      ) : null}
      {showSwipeHint && items.length > 1 ? (
        <div className={styles.viewerSwipeCoach} aria-live="polite">
          <span className={styles.viewerSwipeChevrons} aria-hidden="true">
            <Icon name="arrows-chevron-up" size={18} />
            <Icon name="arrows-chevron-down" size={18} />
          </span>
          <span>{h.swipeHint}</span>
        </div>
      ) : null}
      </div>
      {items.length > 1 ? (
          <div ref={railRef} className={styles.viewerRail} role="tablist" aria-label="快捷切换视频">
            {items.map((item, index) => (
              <button
                key={item.title}
                type="button"
                role="tab"
                className={styles.viewerThumb}
                aria-selected={index === active}
                aria-label={`${index + 1}. ${item.title}`}
                onClick={() => jumpToSlide(index)}
              >
                <img src={item.art} alt="" loading="lazy" />
              </button>
            ))}
          </div>
      ) : null}
    </div>
    </div>,
    document.body,
  );
}

/** 接单广场 card: a project open for creators, with a take-order CTA instead of like/同款. */
function OrderCard({ item, index }: { item: OrderItem; index: number }) {
  const open = item.status === "招募中";
  return (
    <article className={styles.orderCard} style={{ "--i": Math.min(index, 11) } as CSSProperties}>
      <LoadImage src={item.poster} alt="" wrapClassName={styles.orderCoverLoad} />
      <span className={styles.orderAudience}>{item.audience}</span>
      <span className={styles.orderStatus} data-state={open ? "open" : "closed"}>
        {item.status}
      </span>
      <div className={styles.orderOverlay}>
        <h3 className={styles.orderTitle}>{item.title}</h3>
        <p className={styles.orderMeta}>
          {item.genres.join(" · ")} · {item.region} · {item.episodes} 集
        </p>
        {open ? (
          <ButtonLink variant="primary" size="sm" className={styles.orderCta} to="/script" aria-label={`接单 · ${item.title}`}>
            接单
          </ButtonLink>
        ) : (
          <span className={styles.orderCtaDisabled} aria-disabled="true">
            暂不接单
          </span>
        )}
      </div>
    </article>
  );
}

function AcademyCourseCard({
  item,
  index,
  learnersLabel,
}: {
  item: AcademyBoardItem;
  index: number;
  learnersLabel: string;
}) {
  return (
    <article className={styles.boardCard} style={{ "--i": Math.min(index, 11) } as CSSProperties}>
      <Link to={item.href} className={styles.boardCover} tabIndex={-1} aria-hidden="true">
        <LoadImage src={academyImg(item.cover)} alt="" wrapClassName={styles.boardCoverLoad} />
        {item.badge ? <span className={styles.boardTag}>{item.badge}</span> : null}
      </Link>
      <div className={styles.boardBody}>
        <div className={styles.boardCopy}>
          <Link to={item.href} className={styles.boardTitle}>
            {item.title}
          </Link>
          <p className={styles.boardMeta}>
            <span>{item.mentor}</span>
            <span aria-hidden="true">·</span>
            <span>{learnersLabel}</span>
          </p>
        </div>
      </div>
    </article>
  );
}

/** Custom filter dropdown — avoids native `<select>` styling limits on mobile. */
function OrderFilterDropdown({
  label,
  value,
  options,
  open,
  onOpenChange,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  open: boolean;
  onOpenChange: (next: boolean) => void;
  onChange: (next: string) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const display = value === "全部" ? label : value;

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) onOpenChange(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  return (
    <div className={styles.orderFilter} ref={rootRef}>
      <button
        type="button"
        className={styles.orderSelect}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => onOpenChange(!open)}
      >
        <span className={styles.orderSelectLabel}>{display}</span>
        <Icon name="arrows-chevron-down" size={14} aria-hidden="true" />
      </button>
      {open ? (
        <ul className={styles.orderMenu} role="listbox" aria-label={label}>
          {options.map((item) => {
            const selected = value === item;
            return (
              <li key={item} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={styles.orderOption}
                  onClick={() => {
                    onChange(item);
                    onOpenChange(false);
                  }}
                >
                  {item === "全部" ? `${label} · 全部` : item}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function ContestBoardCard({
  contest,
  index,
  lang,
  statusLabel,
  timing,
  actionLabel,
}: {
  contest: (typeof CONTESTS)[number];
  index: number;
  lang: "zh" | "en";
  statusLabel: string;
  timing: string;
  actionLabel: string;
}) {
  const poster = CONTEST_POSTERS[contest.id];
  return (
    <article className={styles.boardCard} style={{ "--i": Math.min(index, 11) } as CSSProperties}>
      <Link
        to={contestRulesHref(contest.id)}
        className={styles.boardCover}
        style={{ "--h": contest.hue } as CSSProperties}
        tabIndex={-1}
        aria-hidden="true"
      >
        {poster ? (
          <LoadImage src={poster} alt="" wrapClassName={styles.boardCoverLoad} />
        ) : (
          <span className={styles.contestFallback}>
            <span className={styles.contestSlogan}>{contest.slogan[lang]}</span>
            <span className={styles.contestSloganSub}>{contest.sloganSub[lang]}</span>
          </span>
        )}
        <span className={styles.boardTag}>{statusLabel}</span>
      </Link>
      <div className={styles.boardBody}>
        <Avatar className={styles.boardAvatar} name={contest.sponsor[lang]} size="md" />
        <div className={styles.boardCopy}>
          <Link to={contestRulesHref(contest.id)} className={styles.boardTitle}>
            {contest.name[lang]}
          </Link>
          <p className={styles.boardMeta}>
            <span>{timing}</span>
            <span aria-hidden="true">·</span>
            <span>{actionLabel}</span>
          </p>
        </div>
      </div>
    </article>
  );
}

export function JumpTvFeed({ kind = DEFAULT_CREATE_KIND, onKindChange }: JumpTvFeedProps) {
  const reduce = useReducedMotion();
  const theme = useDocumentTheme();
  const { t, locale } = useLocale();
  const h = t.home;
  const isZh = locale.startsWith("zh");
  const contestLang = isZh ? "zh" : "en";
  const contestCopy = CONTEST_COPY[contestLang];
  const primaries = useMemo(() => FEED_PRIMARIES, []);
  const playsFormat = useMemo(
    () => new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }),
    [locale],
  );
  const learnersFormat = useMemo(
    () => (n: number) => {
      const compact = playsFormat.format(n);
      return isZh ? `${compact} 人在学` : `${compact} learners`;
    },
    [isZh, playsFormat],
  );
  const [feedPrimary, setFeedPrimary] = useState<FeedPrimaryId>(() =>
    initialPrimaryFromKind(kind),
  );
  const [filter, setFilter] = useState<string>("全部");
  const [liked, setLiked] = useState<ReadonlySet<string>>(() => new Set());
  const [likeBump, setLikeBump] = useState<Record<string, number>>({});
  const [author, setAuthor] = useState<string | null>(null);
  const [orderRegion, setOrderRegion] = useState<string>("全部");
  const [orderStatus, setOrderStatus] = useState<string>("全部");
  const [orderQuery, setOrderQuery] = useState("");
  const [orderSearchOpen, setOrderSearchOpen] = useState(false);
  const orderSearchRef = useRef<HTMLInputElement>(null);
  const orderSearchExpanded = orderSearchOpen || orderQuery.trim().length > 0;
  const [orderMenu, setOrderMenu] = useState<"audience" | "region" | "status" | null>(null);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  /* Mobile filter dropdown: close on outside tap, Escape, or when the tab changes. */
  useEffect(() => {
    if (!filterMenuOpen) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      if (!filterMenuRef.current?.contains(event.target as Node)) setFilterMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFilterMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [filterMenuOpen]);

  useEffect(() => {
    setFilterMenuOpen(false);
    setOrderMenu(null);
  }, [feedPrimary]);
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  const feedRef = useRef<HTMLElement>(null);
  const [showCreators, setShowCreators] = useState<boolean>(() => {
    try {
      return localStorage.getItem("uiarc-feed-creators") !== "0";
    } catch {
      return true;
    }
  });
  const toggleCreators = () => {
    setShowCreators((current) => {
      const next = !current;
      try {
        localStorage.setItem("uiarc-feed-creators", next ? "1" : "0");
      } catch {
        /* storage unavailable: keep in-memory state */
      }
      if (!next) setAuthor(null);
      return next;
    });
  };

  useEffect(() => {
    if (detailIndex == null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [detailIndex]);

  const activePrimary =
    primaries.find((item) => item.id === feedPrimary) ?? primaries[0] ?? FEED_PRIMARIES[1];
  const activeTitle = h.feedPrimary[activePrimary.id] ?? activePrimary.title;
  /* Board tabs: dedicated grids, no creator stories / like feed. */
  const isOrder = activePrimary.id === "order-plaza";
  const isAcademy = activePrimary.id === "academy";
  const isContest = activePrimary.id === "contest";
  const isSpecialBoard = isOrder || isAcademy || isContest;
  const orderItems = useMemo(
    () =>
      ORDER_ITEMS.filter(
        (item) =>
          (filter === "全部" || item.audience === filter) &&
          (orderRegion === "全部" || item.region === orderRegion) &&
          (orderStatus === "全部" || item.status === orderStatus) &&
          (!orderQuery.trim() || item.title.includes(orderQuery.trim())),
      ),
    [filter, orderRegion, orderStatus, orderQuery],
  );
  const academyItems = useMemo(
    () =>
      ACADEMY_BOARD_ITEMS.filter((item) => filter === "全部" || item.chip === filter),
    [filter],
  );
  const contestItems = useMemo(
    () =>
      CONTESTS.filter((item) => {
        if (filter === "全部") return true;
        return CONTEST_STATUS_FILTER[item.status] === filter;
      }),
    [filter],
  );

  const feedNavLinks = useMemo(() => {
    const ids = FEED_GROUPS.flatMap((group) => group.ids).filter((id) => VISIBLE_FEED_TABS.includes(id));
    return ids
      .map((id) => primaries.find((primary) => primary.id === id))
      .filter((primary): primary is NonNullable<typeof primary> => Boolean(primary))
      .map((primary) => ({
        id: primary.id,
        label: h.feedPrimary[primary.id] ?? primary.title,
        href: `#feed-${primary.id}`,
      }));
  }, [h, primaries]);

  function toggleLike(title: string) {
    setLiked((current) => {
      const next = new Set(current);
      if (next.has(title)) {
        next.delete(title);
        return next;
      }
      next.add(title);
      setLikeBump((bumps) => ({ ...bumps, [title]: (bumps[title] ?? 0) + 1 }));
      return next;
    });
  }

  const selectPrimary = (id: FeedPrimaryId) => {
    const next = primaries.find((item) => item.id === id);
    if (!next) return;
    if (next.id === feedPrimary) return;
    startTransition(() => {
      setFeedPrimary(id);
      setFilter("全部");
      setAuthor(null);
      if (syncsCreateKind(next.id) && next.createKind !== kind) onKindChange?.(next.createKind);
    });
  };

  /* Sidebar 剧本创作 → /#feed-order-plaza; leaving that hash returns to the home feed board. */
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === "#feed-order-plaza") {
      selectPrimary("order-plaza");
      window.setTimeout(() => feedRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
      return;
    }
    if (feedPrimary === "order-plaza") {
      selectPrimary(initialPrimaryFromKind(kind));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash]);

  const feedItems = useMemo(() => {
    /* 爆款AI剧 also carries the script items (formerly 剧本广场 / IP广场). */
    const pool: FeedItem[] = FEED_ITEMS.filter((item) =>
      activePrimary.id === "film"
        ? item.createKind === "film" || item.createKind === "script"
        : item.createKind === activePrimary.createKind,
    );

    if (!activePrimary.filterByChip || filter === "全部") return pool;
    return pool.filter((item) => item.chip === filter);
  }, [activePrimary, filter]);

  const creators = useMemo(() => {
    const seen = new Set<string>();
    const rows: { name: string; avatar: string; badge?: CreatorBadge }[] = [];
    for (const item of feedItems) {
      if (seen.has(item.author)) continue;
      seen.add(item.author);
      rows.push({ name: item.author, avatar: item.avatar, badge: item.badge });
    }
    return rows;
  }, [feedItems]);

  const shownItems = author ? feedItems.filter((item) => item.author === author) : feedItems;
  /* Remounting the grid replays the entrance animation for every switch. */
  const gridKey = `${feedPrimary}|${filter}|${author ?? ""}`;

  useEffect(() => {
    if (detailIndex == null) return;
    if (detailIndex >= shownItems.length) setDetailIndex(null);
  }, [detailIndex, shownItems.length]);

  const openDetail = (item: FeedItem) => {
    const index = shownItems.findIndex((row) => row.title === item.title);
    if (index < 0) return;
    setDetailIndex(index);
  };

  useLayoutEffect(() => {
    const node = feedRef.current;
    const duoQuery =
      "(hover: none) and (pointer: coarse) and (min-width: 940px) and (max-width: 970px) and (max-height: 720px)";
    const duo = typeof window !== "undefined" ? window.matchMedia(duoQuery) : null;

    const pane = node?.closest("main") ?? null;

    const syncEdge = () => {
      if (!node) return;
      const paneRect = pane?.getBoundingClientRect();
      if (!paneRect) return;
      const rect = node.getBoundingClientRect();
      /* Use the tighter side so a mid-animation measure cannot push the bar past the pane. */
      const edge = Math.max(0, Math.min(rect.left - paneRect.left, paneRect.right - rect.right));
      node.style.setProperty("--feed-edge", `${edge}px`);
    };

    const clearBleed = () => {
      node?.style.setProperty("--feed-grow", "0px");
      node?.style.setProperty("--feed-shift", "0px");
      node?.style.setProperty("--feed-expand", "0");
      syncEdge();
    };

    let trackFrame = 0;
    let stableFrames = 0;
    let lastBox = "";
    const syncLayout = () => {
      if (!node || reduce || duo?.matches || isOrder) clearBleed();
      else sync();
    };
    const trackBox = () => {
      trackFrame = 0;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const paneRect = pane?.getBoundingClientRect();
      const box = `${rect.left.toFixed(1)}:${rect.width.toFixed(1)}:${paneRect?.left.toFixed(1) ?? ""}:${paneRect?.width.toFixed(1) ?? ""}`;
      if (box !== lastBox) {
        lastBox = box;
        stableFrames = 0;
        syncLayout();
      } else {
        stableFrames += 1;
      }
      if (stableFrames < 12) trackFrame = requestAnimationFrame(trackBox);
    };
    const startTrack = () => {
      stableFrames = 0;
      if (!trackFrame) trackFrame = requestAnimationFrame(trackBox);
    };
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            startTrack();
          });
    if (node) resizeObserver?.observe(node);
    if (pane) resizeObserver?.observe(pane);

    /* 接单广场 stays flush with the page column — no scroll expand. */
    if (!node || reduce || duo?.matches || isOrder) {
      clearBleed();
      startTrack();
      return () => {
        if (trackFrame) cancelAnimationFrame(trackFrame);
        resizeObserver?.disconnect();
      };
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
      if (duo?.matches || isOrder) {
        clearBleed();
        return;
      }
      const rect = node.getBoundingClientRect();
      const rootRect = scrollRoot?.getBoundingClientRect();
      const viewTop = rootRect?.top ?? 0;
      const viewH = (rootRect?.height ?? window.innerHeight) || 1;
      /*
        Stay flush with the page column by default. Only expand after the feed
        has scrolled past mid-viewport, finishing near the sticky top.
      */
      const start = viewTop + viewH * 0.48;
      const end = viewTop + Math.min(96, viewH * 0.1);
      const progress = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, start - end)));

      /* Bleed toward the main pane edges (not window), leaving a slim gutter on both sides. */
      const page = node.closest("[data-page-column]") as HTMLElement | null;
      const pageRect = page?.getBoundingClientRect();
      const padL = page ? parseFloat(getComputedStyle(page).paddingLeft) || 0 : 0;
      const padR = page ? parseFloat(getComputedStyle(page).paddingRight) || 0 : 0;
      const contentLeft = (pageRect?.left ?? rect.left) + padL;
      const contentRight = (pageRect?.right ?? rect.right) - padR;
      const paneLeft = rootRect?.left ?? 0;
      const paneRight = paneLeft + (scrollRoot ? scrollRoot.clientWidth : window.innerWidth);
      const gutter = 28;
      const leftRoom = Math.max(0, contentLeft - paneLeft - gutter);
      const rightRoom = Math.max(0, paneRight - contentRight - gutter);
      const room = Math.min(leftRoom, rightRoom);

      node.style.setProperty("--feed-grow", `${room * 2 * progress}px`);
      node.style.setProperty("--feed-shift", `${-room * progress}px`);
      node.style.setProperty("--feed-expand", `${progress}`);
      syncEdge();
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(sync);
    };

    const onDuoChange = () => {
      if (duo?.matches || isOrder) clearBleed();
      else sync();
      startTrack();
    };

    sync();
    startTrack();
    scrollRoot?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    duo?.addEventListener("change", onDuoChange);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      if (trackFrame) cancelAnimationFrame(trackFrame);
      resizeObserver?.disconnect();
      scrollRoot?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      duo?.removeEventListener("change", onDuoChange);
    };
  }, [reduce, isOrder]);

  return (
    <section ref={feedRef} className={styles.feed} aria-label={activeTitle}>
      <div className={styles.feedBar}>
        {isOrder ? (
          <>
            <h1 className={styles.feedTitle}>{activeTitle}</h1>
            <div className={styles.orderTools}>
              <div className={styles.orderFilters}>
                <OrderFilterDropdown
                  label="受众"
                  value={filter}
                  options={ORDER_FILTERS}
                  open={orderMenu === "audience"}
                  onOpenChange={(next) => setOrderMenu(next ? "audience" : null)}
                  onChange={setFilter}
                />
                <OrderFilterDropdown
                  label="市场"
                  value={orderRegion}
                  options={ORDER_REGIONS}
                  open={orderMenu === "region"}
                  onOpenChange={(next) => setOrderMenu(next ? "region" : null)}
                  onChange={setOrderRegion}
                />
                <OrderFilterDropdown
                  label="状态"
                  value={orderStatus}
                  options={ORDER_STATUSES}
                  open={orderMenu === "status"}
                  onOpenChange={(next) => setOrderMenu(next ? "status" : null)}
                  onChange={setOrderStatus}
                />
              </div>
              <div
                className={styles.orderSearchWrap}
                data-open={orderSearchExpanded || undefined}
              >
                <button
                  type="button"
                  className={styles.orderSearchToggle}
                  aria-label="搜索项目"
                  aria-expanded={orderSearchExpanded}
                  onClick={() => {
                    setOrderSearchOpen(true);
                    requestAnimationFrame(() => orderSearchRef.current?.focus());
                  }}
                >
                  <Icon name="tools-search" size={16} aria-hidden="true" />
                </button>
                <input
                  ref={orderSearchRef}
                  type="search"
                  className={styles.orderSearch}
                  placeholder="搜索项目"
                  aria-label="搜索项目名称"
                  value={orderQuery}
                  onChange={(event) => setOrderQuery(event.target.value)}
                  onFocus={() => setOrderSearchOpen(true)}
                />
                <button
                  type="button"
                  className={styles.orderSearchClose}
                  aria-label="关闭搜索"
                  onClick={() => {
                    setOrderQuery("");
                    setOrderSearchOpen(false);
                  }}
                >
                  <Icon name="indicators-circle-x" size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className={styles.feedTabRow}>
              <FloatingNavbar
                className={styles.feedTitleRow}
                embedded
                brand={null}
                cta={null}
                hideOnScroll={false}
                theme={theme}
                accentColor="var(--accent)"
                aria-label={h.feedSectionsAria}
                active={activeTitle}
                links={feedNavLinks}
                onNavigate={(link, event) => {
                  event.preventDefault();
                  const id = link.href.replace("#feed-", "") as FeedPrimaryId;
                  if (FEED_PRIMARIES.some((item) => item.id === id)) selectPrimary(id);
                }}
              />
              <div className={styles.filterMenuWrap} ref={filterMenuRef}>
                <button
                  type="button"
                  className={styles.filterTrigger}
                  aria-haspopup="listbox"
                  aria-expanded={filterMenuOpen}
                  aria-label={`${h.feedFiltersAria}：${h.filter[filter] ?? filter}`}
                  onClick={() => setFilterMenuOpen((open) => !open)}
                >
                  <Icon name="metrics-sliders-horizontal" size={16} aria-hidden="true" />
                  <span>{h.filter[filter] ?? filter}</span>
                </button>
                {filterMenuOpen ? (
                  <ul className={styles.filterMenu} role="listbox" aria-label={h.feedFiltersAria}>
                    {activePrimary.filters.map((item) => (
                      <li key={`${feedPrimary}-menu-${item}`}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={filter === item}
                          className={styles.filterOption}
                          onClick={() => {
                            setFilter(item);
                            setAuthor(null);
                            setFilterMenuOpen(false);
                          }}
                        >
                          {h.filter[item] ?? item}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
            <div className={styles.filterRow}>
            <div
              className={styles.filters}
              role="toolbar"
              aria-label={`${activeTitle} · ${h.feedFiltersAria}`}
            >
              {activePrimary.filters.map((item) => {
                const on = filter === item;
                return (
                  <button
                    key={`${feedPrimary}-${item}`}
                    type="button"
                    className={styles.filter}
                    aria-pressed={on}
                    onClick={() => {
                      setFilter(item);
                      setAuthor(null);
                    }}
                  >
                    {on ? (
                      <motion.span
                        /* Scope by primary — avoid cross-tab layout projection jank. */
                        layoutId={reduce ? undefined : `feed-filter-pill-${feedPrimary}`}
                        className={styles.filterPill}
                        transition={
                          reduce
                            ? { duration: 0 }
                            : { type: "tween", duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                        }
                      />
                    ) : null}
                    <span className={styles.filterLabel}>{h.filter[item] ?? item}</span>
                  </button>
                );
              })}
            </div>
            {isSpecialBoard || !CREATORS_ENABLED ? null : (
              <button
                type="button"
                role="switch"
                aria-checked={showCreators}
                className={styles.creatorsSwitch}
                onClick={toggleCreators}
              >
                <span>{isZh ? "创作者" : "Creators"}</span>
                <span className={styles.creatorsTrack} aria-hidden="true">
                  <span className={styles.creatorsThumb} />
                </span>
              </button>
            )}
            </div>
            {isSpecialBoard || !CREATORS_ENABLED || !showCreators ? null : (
              <div className={styles.storiesRow}>
                <ul className={styles.stories} aria-label={h.storiesAria}>
                  {creators.map((creator) => {
                    const on = author === creator.name;
                    const badgeLabel = creator.badge ? h.badge[creator.badge] : "";
                    return (
                      <li key={creator.name}>
                        <button
                          type="button"
                          className={styles.story}
                          aria-pressed={on}
                          aria-label={badgeLabel ? `${creator.name} · ${badgeLabel}` : creator.name}
                          onClick={() => setAuthor((current) => (current === creator.name ? null : creator.name))}
                        >
                          <span className={styles.storyFace} data-badge={creator.badge}>
                            <LoadImage
                              className={styles.storyPhoto}
                              wrapClassName={styles.storyPhotoLoad}
                              src={creator.avatar}
                              alt=""
                            />
                            {creator.badge ? (
                              <span className={styles.creatorBadge}>
                                <img src={CREATOR_BADGES[creator.badge]} alt="" />
                              </span>
                            ) : null}
                          </span>
                          <span className={styles.storyName}>{creator.name}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </>
        )}
      </div>

      <div
        key={gridKey}
        className={isOrder ? styles.orderGrid : isSpecialBoard ? styles.boardGrid : styles.grid}
      >
        {isOrder ? (
          <>
            <section className={styles.orderHero} aria-label="公开招募">
              <img
                className={styles.orderHeroImg}
                src="/order-plaza/hero.webp"
                alt="短剧接单广场 公开招募：有剧本、有算力、有分成，个人和团队都能接"
                draggable={false}
              />
            </section>
            {orderItems.length ? (
              orderItems.map((item, index) => <OrderCard key={item.id} item={item} index={index} />)
            ) : (
              <p className={styles.orderEmpty}>没有符合条件的项目，换个筛选试试。</p>
            )}
          </>
        ) : isAcademy ? (
          academyItems.length ? (
            academyItems.map((item, index) => (
              <AcademyCourseCard
                key={item.key}
                item={item}
                index={index}
                learnersLabel={learnersFormat(item.learners)}
              />
            ))
          ) : (
            <p className={styles.orderEmpty}>{isZh ? "这一类课程暂时还没有。" : "No courses in this group yet."}</p>
          )
        ) : isContest ? (
          contestItems.length ? (
            contestItems.map((contest, index) => (
              <ContestBoardCard
                key={contest.id}
                contest={contest}
                index={index}
                lang={contestLang}
                statusLabel={contestCopy.statusLabel[contest.status]}
                timing={timingOf(contest, contestCopy, contestLang)}
                actionLabel={
                  contest.status === "ended"
                    ? contestCopy.view
                    : contest.status === "upcoming"
                      ? contestCopy.rules
                      : contestCopy.join
                }
              />
            ))
          ) : (
            <p className={styles.orderEmpty}>{contestCopy.empty}</p>
          )
        ) : (
          <>
        {shownItems.map((item, index) => {
          const actionLabel =
            item.action === "拍同款" ? h.shootSame : h.remake;
          const likedOn = liked.has(item.title);
          const bump = likeBump[item.title] ?? 0;
          return (
            <article
              key={item.title}
              className={styles.card}
              style={{ "--i": Math.min(index, 11) } as CSSProperties}
            >
              <div className={styles.cardMedia}>
                <button
                  type="button"
                  className={styles.cardCover}
                  aria-label={item.title}
                  onClick={() => openDetail(item)}
                >
                  <LoadImage src={item.art} alt="" wrapClassName={styles.coverLoad} />
                  {reduce ? null : <CardVideo src={item.video} poster={item.art} />}
                </button>
                <span className={styles.cardKind}>{h.chip[item.chip] ?? item.chip}</span>
                <button
                  type="button"
                  className={styles.cardLike}
                  aria-pressed={likedOn}
                  aria-label={`${likedOn ? h.unlike : h.like} · ${item.title}`}
                  onClick={() => toggleLike(item.title)}
                >
                  <span
                    key={bump}
                    className={styles.cardLikeHeart}
                    data-bump={bump > 0 || undefined}
                  >
                    <Icon name="tools-heart" size={12} aria-hidden="true" />
                  </span>
                  <span className={styles.cardLikeCount}>{playsFormat.format(item.like + (likedOn ? 1 : 0))}</span>
                </button>
                <span className={styles.cardPlays}>
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <path d="M2 1.2v7.6L8.4 5z" fill="currentColor" />
                  </svg>
                  {playsFormat.format(item.plays)}
                </span>
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardAvatarWrap}>
                  <LoadImage
                    className={styles.cardAvatar}
                    wrapClassName={styles.avatarLoad}
                    src={item.avatar}
                    alt=""
                  />
                  {item.badge ? (
                    <FeedAvatarBadge className={styles.creatorBadge} title={h.badge[item.badge]} />
                  ) : null}
                </div>
                <div className={styles.cardCopy}>
                  <h3 className={styles.cardTitle}>
                    <button type="button" className={styles.cardTitleBtn} onClick={() => openDetail(item)}>
                      {item.title}
                    </button>
                    {item.awarded ? (
                      <span className={styles.cardMedal} title={h.featured} aria-label={h.featured}>
                        <Icon name="tools-star" size={14} aria-hidden="true" />
                      </span>
                    ) : null}
                  </h3>
                  <p className={styles.cardMeta}>{item.author}</p>
                </div>
                <ButtonLink
                  variant="secondary"
                  size="sm"
                  className={styles.cardSame}
                  to={item.href}
                  aria-label={actionLabel}
                >
                  {item.action === "拍同款" ? (
                    <Icon name="playback-video" size={14} aria-hidden="true" />
                  ) : (
                    <Icon name="code-copy" size={14} aria-hidden="true" />
                  )}
                  <span>{actionLabel}</span>
                </ButtonLink>
              </div>
            </article>
          );
        })}
          </>
        )}
      </div>

      {detailIndex != null && shownItems[detailIndex] ? (
        <FeedViewer
          items={shownItems}
          startIndex={detailIndex}
          liked={liked}
          likeBump={likeBump}
          playsFormat={playsFormat}
          h={h}
          onClose={() => setDetailIndex(null)}
          onToggleLike={toggleLike}
        />
      ) : null}
    </section>
  );
}
