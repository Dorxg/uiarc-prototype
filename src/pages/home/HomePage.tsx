import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  type UIEvent,
} from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import LiquidGlass from "@/ApexUI-Kit/LiquidGlass/LiquidGlass";
import { Icon } from "@/components/Icon";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { useWorkspace } from "@/pages/space/useWorkspace";
import { FILE_KIND_ICON, type FileKind } from "@/pages/space/spaceData";
import { allProjectFiles, useExtraFiles } from "@/pages/space/spaceFileStore";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { motionTokens } from "@/components/arc/lib/motion-tokens";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  ACTIVITIES,
  CREATE_KINDS,
  DEFAULT_CREATE_KIND,
  type CreateKind,
} from "./home-data";
import { CanvasPanel } from "./CanvasPanel";
import { VideoComposer } from "./VideoComposer";
import { MarketingComposer } from "./MarketingComposer";
import { FilmComposer } from "./FilmComposer";
import { DesktopCreateHint } from "./DesktopCreateHint";
import { JumpTvFeed } from "./JumpTvFeed";
import styles from "./HomePage.module.css";

/** Phone chrome + Duo inner landscape — creation flows belong on desktop. */
const MOBILE_CREATE_QUERY =
  "(max-width: 860px), (hover: none) and (pointer: coarse) and (min-width: 940px) and (max-width: 970px) and (max-height: 720px)";

function subscribeMobileCreate(listener: () => void) {
  const mql = window.matchMedia(MOBILE_CREATE_QUERY);
  mql.addEventListener("change", listener);
  return () => mql.removeEventListener("change", listener);
}

const KIND_ICONS: Record<CreateKind, ReactNode> = {
  script: <Icon name="documents-file-pen-line" size={18} aria-hidden="true" />,
  film: <Icon name="playback-film" size={18} aria-hidden="true" />,
  canvas: <Icon name="layouts-layout-grid" size={18} aria-hidden="true" />,
  video: <Icon name="playback-video" size={18} aria-hidden="true" />,
  marketing: (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4.2 6.5h11.6l-.8 9.2a1.4 1.4 0 0 1-1.4 1.3H6.4a1.4 1.4 0 0 1-1.4-1.3l-.8-9.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M7 8.5V6a3 3 0 0 1 6 0v2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};

const sloganMotion = {
  initial: { opacity: 0, y: 12, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -10, filter: "blur(6px)" },
};
const sloganTransition = { duration: 0.34, ease: [0.22, 1, 0.36, 1] as const };

/** Splits the headline so the module's key phrase can be lit up and animate in a beat later. */
function renderSlogan(headline: string, highlight: string | undefined, reduce: boolean) {
  const at = highlight ? headline.indexOf(highlight) : -1;
  if (!highlight || at < 0) return headline;
  return (
    <>
      {headline.slice(0, at)}
      <motion.span
        className={styles.sloganEm}
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: reduce ? 0 : 0.14, ease: [0.22, 1, 0.36, 1] }}
      >
        {highlight}
      </motion.span>
      {headline.slice(at + highlight.length)}
    </>
  );
}

const fadeSwap = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -2 },
};

type ActsTab = "acts" | "projects";

/** Thin track + thumb under a horizontal rail; drag the thumb (or track) to scroll. */
function ActsRailScrubber({
  listRef,
  label,
}: {
  listRef: RefObject<HTMLUListElement | null>;
  label: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; startScroll: number } | null>(null);
  const [metrics, setMetrics] = useState({ ratio: 1, offset: 0, overflow: false });
  const [dragging, setDragging] = useState(false);

  const sync = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const overflow = scrollWidth > clientWidth + 1;
    const ratio = overflow ? clientWidth / scrollWidth : 1;
    const maxScroll = Math.max(1, scrollWidth - clientWidth);
    const travel = Math.max(0, 1 - ratio);
    const offset = overflow ? (scrollLeft / maxScroll) * travel : 0;
    setMetrics({ ratio, offset, overflow });
  }, [listRef]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    sync();
    const ro = new ResizeObserver(() => sync());
    ro.observe(el);
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [listRef, sync]);

  const scrollFromClientX = (clientX: number) => {
    const el = listRef.current;
    const track = trackRef.current;
    if (!el || !track || !metrics.overflow) return;
    const rect = track.getBoundingClientRect();
    const travelPx = rect.width * (1 - metrics.ratio);
    if (travelPx <= 0) return;
    const thumbCenter = clientX - rect.left - (rect.width * metrics.ratio) / 2;
    const t = Math.min(1, Math.max(0, thumbCenter / travelPx));
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollLeft = t * maxScroll;
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!metrics.overflow || event.button !== 0) return;
    const el = listRef.current;
    if (!el) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    scrollFromClientX(event.clientX);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: el.scrollLeft,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const el = listRef.current;
    const track = trackRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !el || !track) return;
    const { scrollWidth, clientWidth } = el;
    const ratio = clientWidth / Math.max(1, scrollWidth);
    const travelPx = track.getBoundingClientRect().width * Math.max(0, 1 - ratio);
    if (travelPx <= 0) return;
    const maxScroll = scrollWidth - clientWidth;
    const delta = ((event.clientX - drag.startX) / travelPx) * maxScroll;
    el.scrollLeft = drag.startScroll + delta;
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
  };

  return (
    <div
      ref={trackRef}
      className={styles.actsScrub}
      role="scrollbar"
      aria-label={label}
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(metrics.offset * 100)}
      data-overflow={metrics.overflow ? "true" : "false"}
      data-dragging={dragging ? "true" : "false"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <span className={styles.actsScrubTrack} aria-hidden="true" />
      <span
        className={styles.actsScrubThumb}
        aria-hidden="true"
        style={{
          width: `${metrics.ratio * 100}%`,
          left: `${metrics.offset * 100}%`,
        }}
      />
    </div>
  );
}

const ACTS_COPY = {
  zh: {
    tabs: { acts: "近期上新", projects: "最近项目" },
    plays: (n: string) => `${n} 播放`,
    aria: "首页动态",
    featuresLabel: "最近更新的功能",
    modelsLabel: "最近上新的模型",
    features: [
      { tag: "素材库", title: "项目资产与生成记录", when: "今天", href: "/space" },
      { tag: "项目", title: "文件可移交成员", when: "昨天", href: "/space" },
      { tag: "画布", title: "分镜批量出图", when: "3 天前", href: "/canvas" },
    ],
    emptyTitle: "还没有文件，去项目里新建",
    emptyMeta: "进入项目资源",
    fileKinds: { episode: "剧集", canvas: "画布", short: "短视频", script: "剧本" } as Record<FileKind, string>,
    newBadge: "新上线",
    ago: (min: number) =>
      min < 1 ? "刚刚" : min < 60 ? `${min} 分钟前` : min < 1440 ? `${Math.floor(min / 60)} 小时前` : `${Math.floor(min / 1440)} 天前`,
  },
  en: {
    tabs: { acts: "What's new", projects: "Recent projects" },
    plays: (n: string) => `${n} plays`,
    aria: "Home highlights",
    featuresLabel: "Recently updated features",
    modelsLabel: "Newly added models",
    features: [
      { tag: "Library", title: "Project assets & history", when: "Today", href: "/space" },
      { tag: "Projects", title: "Hand over files", when: "Yesterday", href: "/space" },
      { tag: "Canvas", title: "Batch storyboard images", when: "3 d ago", href: "/canvas" },
    ],
    emptyTitle: "No files yet — create one in a project",
    emptyMeta: "Open Project assets",
    fileKinds: { episode: "Episode", canvas: "Canvas", short: "Short", script: "Script" } as Record<FileKind, string>,
    newBadge: "New",
    ago: (min: number) =>
      min < 1 ? "Just now" : min < 60 ? `${min} min ago` : min < 1440 ? `${Math.floor(min / 60)} h ago` : `${Math.floor(min / 1440)} d ago`,
  },
} as const;

const FILE_KIND_HUE: Record<FileKind, number> = {
  episode: 250,
  canvas: 160,
  short: 340,
  script: 80,
};

/** Corner arrow that slides in when a card is hovered / focused. */
function ActArrow() {
  return (
    <span className={styles.actArrow} aria-hidden="true">
      <Icon name="arrows-arrow-up-right" size={14} aria-hidden="true" />
    </span>
  );
}

function CreatePlus({ compact = false }: { compact?: boolean }) {
  const size = compact ? 40 : 56;
  const radius = size / 2;
  return (
    <span className={styles.plusGlass} aria-hidden="true">
      <LiquidGlass
        className={styles.plusLiquid}
        height={size}
        style={{ width: size }}
        draggable={false}
        frost={0.16}
        refraction={0.48}
        chroma={0.22}
        vibrancy={0.32}
        tint="#eef4fa"
        tintAmount={0.1}
        merge={4}
        maxDpr={1.1}
        items={[
          {
            id: "plus",
            x: 0.5,
            y: 0.5,
            width: 1,
            height: 1,
            radius,
            content: (
              <span className={styles.plus}>
                <Icon name="indicators-plus" size={compact ? 18 : 22} aria-hidden="true" />
              </span>
            ),
          },
        ]}
      />
    </span>
  );
}

export function HomePage() {
  // 侧栏「剧本创作」= 接单广场：只展示接单广场内容，不显示顶部创作区和最近项目。
  const orderView = useLocation().hash === "#feed-order-plaza";
  const reduce = useReducedMotion();
  const { t, locale } = useLocale();
  const h = t.home;
  const isZh = locale.startsWith("zh");
  const [kind, setKind] = useState<CreateKind>(DEFAULT_CREATE_KIND);
  const [desktopHintOpen, setDesktopHintOpen] = useState(false);
  const navigate = useNavigate();
  const lang = isZh ? "zh" : "en";
  const mobileCreate = useSyncExternalStore(
    subscribeMobileCreate,
    () => window.matchMedia(MOBILE_CREATE_QUERY).matches,
    () => false,
  );

  const onCreateNavigate = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!mobileCreate) return;
    event.preventDefault();
    setDesktopHintOpen(true);
  };

  const onComposerSubmit = () => {
    if (mobileCreate) {
      setDesktopHintOpen(true);
      return;
    }
    navigate(current.href);
  };

  /* Only 影视, 短视频 and 画布 are offered for now; 剧本 stays in the data but are hidden. */
  const VISIBLE_KINDS: readonly CreateKind[] = ["film", "video", "canvas", "marketing"];
  const kinds = useMemo(
    () =>
      CREATE_KINDS.filter((item) => VISIBLE_KINDS.includes(item.id)).map((item) => ({
        ...item,
        label: h.kind[item.id].label,
        headline: h.kind[item.id].headline,
        highlight: h.kind[item.id].highlight,
        title: h.kind[item.id].title,
        tools: item.tools.map((tool) => ({
          ...tool,
          display: h.tool[tool.label] ?? tool.label,
        })),
      })),
    [h],
  );

  useEffect(() => {
    if (!VISIBLE_KINDS.includes(kind)) setKind(DEFAULT_CREATE_KIND);
  }, [kind]);

  const current = kinds.find((item) => item.id === kind) ?? kinds[0];

  // 近期活动：对齐学院「活动预告」横滑 rail；超过 4 条按页滑动。
  const ACTS_PAGE_SIZE = 5;
  const actCarousel = ACTIVITIES.length > ACTS_PAGE_SIZE;
  const actSlots = actCarousel ? ACTS_PAGE_SIZE : Math.max(2, ACTIVITIES.length);
  const actPageCount = actCarousel ? Math.ceil(ACTIVITIES.length / ACTS_PAGE_SIZE) : 1;
  const actsRef = useRef<HTMLUListElement>(null);
  const projectsRef = useRef<HTMLUListElement>(null);
  const [actIndex, setActIndex] = useState(0);
  const [actPaused, setActPaused] = useState(false);
  const [actsTab, setActsTab] = useState<ActsTab>("acts");
  const activeActsRailRef = actsTab === "acts" ? actsRef : projectsRef;
  const actsCopy = ACTS_COPY[lang];
  const workspace = useWorkspace();
  const extraFiles = useExtraFiles();
  const recentFiles = useMemo(() => {
    const rows = workspace.projects.flatMap((project) =>
      allProjectFiles(project, extraFiles).map((file) => ({ project, file })),
    );
    return rows.sort((a, b) => a.file.editedMin - b.file.editedMin).slice(0, 10);
  }, [workspace.projects, extraFiles]);
  const carouselOn = actsTab === "acts" && actPageCount > 1;

  useEffect(() => {
    if (actPaused || reduce || !carouselOn) return undefined;
    const id = window.setInterval(() => {
      const el = actsRef.current;
      if (!el) return;
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % actPageCount;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }, 4500);
    return () => window.clearInterval(id);
  }, [actPaused, reduce, carouselOn]);

  const goToAct = (index: number) => {
    const el = actsRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };

  const onActsScroll = (event: UIEvent<HTMLUListElement>) => {
    const el = event.currentTarget;
    if (el.clientWidth === 0) return;
    setActIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const enter = reduce
    ? { duration: motionTokens.duration.instant }
    : { duration: motionTokens.duration.considered, ease: motionTokens.ease.enter };
  const swap = reduce
    ? { duration: motionTokens.duration.instant }
    : { duration: motionTokens.duration.standard, ease: motionTokens.ease.standard };
  const pillSpring = reduce
    ? { duration: motionTokens.duration.instant }
    : motionTokens.spring.morph;

  return (
    <motion.div
      className={styles.home}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={enter}
    >
      {orderView ? null : (
      <section className={styles.core} aria-labelledby="home-headline">
        <div className={styles.createRow} data-kind={kind}>
          <div className={styles.create}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${kind}-${lang}`}
                className={styles.slogan}
                initial={reduce ? false : sloganMotion.initial}
                animate={sloganMotion.animate}
                exit={reduce ? undefined : sloganMotion.exit}
                transition={sloganTransition}
              >
                {renderSlogan(current.headline, current.highlight, reduce ?? false)}
              </motion.p>
            </AnimatePresence>
            <div className={styles.createHead}>
              <LayoutGroup id="home-create-tabs">
                <div className={styles.tabs} role="tablist" aria-label={h.createKindsAria}>
                  {kinds.map((item) => {
                    const selected = kind === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        className={styles.tab}
                        aria-selected={selected}
                        onClick={() => setKind(item.id)}
                      >
                        {selected ? (
                          <motion.span
                            className={styles.tabPill}
                            layoutId="home-create-pill"
                            transition={pillSpring}
                            aria-hidden="true"
                          >
                            <span className={styles.tabFill} />
                            <span className={styles.tabEars} />
                          </motion.span>
                        ) : null}
                        <span className={styles.tabContent}>
                          {selected ? KIND_ICONS[item.id] : null}
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>
            </div>

            <div
              className={styles.panel}
              role="tabpanel"
              aria-label={current.title}
            >
              {kind === "film" || kind === "video" || kind === "canvas" || kind === "marketing" ? (
                <div className={styles.filmSplit} role="group" aria-label={current.title}>
                  <h1 id="home-headline" className={styles.srOnly}>
                    {current.title}
                  </h1>
                  {kind === "film" ? (
                    <FilmComposer lang={lang} onSubmit={onComposerSubmit} />
                  ) : kind === "video" ? (
                    <VideoComposer lang={lang} onSubmit={onComposerSubmit} />
                  ) : kind === "marketing" ? (
                    <MarketingComposer lang={lang} onSubmit={onComposerSubmit} />
                  ) : (
                    <CanvasPanel lang={lang} href={current.href} onNavigate={onCreateNavigate} onSubmit={onComposerSubmit} />
                  )}
                </div>
              ) : (
                <Link className={styles.panelCta} to={current.href} onClick={onCreateNavigate}>
                  <span className={styles.panelInner}>
                    <CreatePlus />
                    <motion.span
                      key={kind}
                      className={styles.panelCopy}
                      initial={reduce ? false : fadeSwap.initial}
                      animate={fadeSwap.animate}
                      transition={swap}
                    >
                      <h1 className={styles.headline} id="home-headline">
                        {current.headline}
                      </h1>
                    </motion.span>
                  </span>
                </Link>
              )}
            </div>

          </div>
        </div>
      </section>
      )}

      {orderView ? null : (
      <section className={styles.acts} aria-label={actsCopy.aria}>
        <div className={styles.actsHead}>
          <SegmentedControl
            label={actsCopy.aria}
            size="sm"
            value={actsTab}
            onValueChange={(next) => {
              setActsTab(next as ActsTab);
              setActIndex(0);
            }}
            options={[
              { value: "acts", label: actsCopy.tabs.acts },
              { value: "projects", label: actsCopy.tabs.projects },
            ]}
          />
          {carouselOn ? (
            <div className={styles.actsDots} role="group" aria-label={actsCopy.tabs.acts}>
              {Array.from({ length: actPageCount }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  className={styles.actsDot}
                  aria-label={`${index + 1} / ${actPageCount}`}
                  aria-current={actIndex === index}
                  onClick={() => goToAct(index)}
                />
              ))}
            </div>
          ) : null}
        </div>
        <div className={styles.actsStage}>
          <ul
            ref={actsRef}
            className={styles.actsList}
            data-active={actsTab === "acts"}
            inert={actsTab !== "acts"}
            style={{ "--rail-count": actSlots } as CSSProperties}
            onScroll={onActsScroll}
            onPointerDown={() => setActPaused(true)}
            onPointerUp={() => setActPaused(false)}
            onPointerLeave={() => setActPaused(false)}
            onPointerCancel={() => setActPaused(false)}
          >
            {ACTIVITIES.map((item) => {
              const copy = h.activity[item.id];
              return (
                <li key={item.id} className={styles.actsItem}>
                  <Link className={styles.act} to={item.href}>
                    <span className={styles.actMedia}>
                      <img
                        src={item.art.replace("{locale}", locale.startsWith("zh") ? "zh" : "en")}
                        alt=""
                        loading="lazy"
                      />
                      <ActArrow />
                    </span>
                    <span className={styles.actBody}>
                      <strong className={styles.actTitle}>
                        {copy.badge ? <span className={styles.actBadge}>{copy.badge}</span> : null}
                        <span>{copy.title}</span>
                      </strong>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <ul
            ref={projectsRef}
            className={styles.actsList}
            data-active={actsTab === "projects"}
            inert={actsTab !== "projects"}
            style={{ "--rail-count": Math.min(5, Math.max(2, recentFiles.length || 1)) } as CSSProperties}
          >
            {recentFiles.length === 0 ? (
              <li className={styles.actsItem}>
                <Link className={styles.act} to="/space">
                  <span className={`${styles.actMedia} ${styles.actCover}`} style={{ "--cover-hue": 250 } as CSSProperties}>
                    <Icon name="indicators-plus" size={28} aria-hidden="true" />
                    <ActArrow />
                  </span>
                  <span className={styles.actBody}>
                    <strong className={styles.actTitle}>{actsCopy.emptyTitle}</strong>
                    <span className={styles.actMeta}>{actsCopy.emptyMeta}</span>
                  </span>
                </Link>
              </li>
            ) : (
              recentFiles.map(({ project, file }) => {
                const href = `/space/${project.id}/files/${file.id}`;
                const kindLabel = actsCopy.fileKinds[file.kind];
                return (
                  <li key={file.id} className={styles.actsItem}>
                    <Link className={styles.act} to={href} state={{ project }}>
                      <span
                        className={`${styles.actMedia} ${styles.actCover} ${file.cover ? styles.actFileCover : ""}`}
                        style={{ "--cover-hue": FILE_KIND_HUE[file.kind] } as CSSProperties}
                        data-kind={file.kind}
                      >
                        {file.cover ? (
                          <img src={file.cover} alt="" loading="lazy" />
                        ) : (
                          <span className={styles.actFileKind}>
                            <UseAnimIcon name={FILE_KIND_ICON[file.kind]} size={28} aria-hidden="true" />
                            <span>{kindLabel}</span>
                          </span>
                        )}
                        <ActArrow />
                      </span>
                      <span className={styles.actBody}>
                        <strong className={styles.actTitle}>{file.name[lang]}</strong>
                        <span className={styles.actMeta}>
                          {kindLabel} · {project.name[lang]} · {actsCopy.ago(file.editedMin)}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
        </div>
        <ActsRailScrubber
          key={actsTab}
          listRef={activeActsRailRef}
          label={lang === "zh" ? "横向滑动指示器" : "Horizontal scroll indicator"}
        />
      </section>
      )}

      <JumpTvFeed
        kind={kind}
        onKindChange={(next) => setKind(VISIBLE_KINDS.includes(next) ? next : DEFAULT_CREATE_KIND)}
      />

      <DesktopCreateHint open={desktopHintOpen} onOpenChange={setDesktopHintOpen} />
    </motion.div>
  );
}
