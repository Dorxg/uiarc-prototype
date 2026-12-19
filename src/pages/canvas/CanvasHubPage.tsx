import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Copy,
  FolderKanban,
  Globe,
  Lock,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Users,
  Wand2,
} from "lucide-react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  CANVAS_TEMPLATES,
  INITIAL_USER_CANVASES,
  type CanvasTemplate,
  type UserCanvasItem,
} from "./canvasData";
import styles from "./CanvasHubPage.module.css";

type CanvasTab = "all" | "mine" | "joined" | "trash";
type TemplateCategory = "all" | CanvasTemplate["category"];
type ViewMode = "grid" | "list";

const QUICK_PROMPTS = {
  zh: [
    "赛博雨夜天台重逢，3 镜头 15 秒短片分镜",
    "极简暗调香水 TVC，主视觉到动态环绕成片",
    "国风青年剑客三视图，锁定角色延展竹林雨战",
  ],
  en: [
    "Cyberpunk rainy rooftop reunion, 3-shot 15s short film",
    "Minimal dark perfume TVC from keyframe to orbit clip",
    "Martial-arts swordsman 3-view sheet + bamboo forest scene",
  ],
} as const;

const COPY = {
  zh: {
    title: "无限画布",
    subtitle: "图片、视频、音频与剧本节点，在一张画布里自由串联全流程",
    newCanvas: "新建空白画布",
    aiCreate: "AI 生成工作流",
    aiCreateDesc: "输入一句话创意，Agent 自动拆解剧本、角色、分镜与成片节点",
    blankCreateDesc: "从空白节点图开始自由编排，支持多模型并行对比与团队协作",
    promptPlaceholder: "输入一句话创意，Agent 自动为你拆解剧本、角色与分镜节点…",
    promptBtn: "进入画布生成",
    recentTitle: "我的画布",
    templatesTitle: "精选工作流模板",
    templatesSub: "官方与创作者验证的高效节点流，支持一键复用",
    searchPlaceholder: "搜索画布名称或所属项目…",
    tabsLabel: "画布范围",
    viewLabel: "视图切换",
    catLabel: "模板分类",
    tabs: {
      all: "最新画布",
      mine: "我创建的",
      joined: "我参与的",
      trash: "回收站",
    },
    categories: {
      all: "全部",
      "short-film": "短片分镜",
      commercial: "商业广告",
      character: "角色设定",
      comic: "漫剧分镜",
      visual: "视觉设计",
    },
    visibility: {
      public: "公开画布",
      team: "团队共享",
      private: "仅自己可见",
    },
    allowApply: "允许应用",
    nodesCount: (n: number) => `${n} 个节点`,
    usesCount: (u: string) => `${u} 次应用`,
    useTemplate: "一键应用",
    openCanvas: "打开画布",
    duplicate: "复制",
    moveTrash: "移至回收站",
    restore: "恢复",
    deleteForever: "彻底删除",
    emptyTitle: "暂无匹配的画布",
    emptyDesc: "试试切换筛选条件，或点击上方新建一张空白画布。",
    trashEmpty: "回收站为空",
    trashHint: "回收站中的画布会在 30 天后自动清理。",
    statusCopied: (name: string) => `已复制「${name}」`,
    statusTrashed: (name: string) => `「${name}」已移至回收站`,
    statusRestored: (name: string) => `已恢复「${name}」`,
  },
  en: {
    title: "Infinite Canvas",
    subtitle: "Link scripts, characters, images, video and audio on one visual board",
    newCanvas: "New blank canvas",
    aiCreate: "Generate with Agent",
    aiCreateDesc: "Describe an idea — Agent breaks it into script, cast, keyframe & video nodes",
    blankCreateDesc: "Start from an empty node graph with multi-model runs and team sharing",
    promptPlaceholder: "Describe an idea — Agent breaks it into linked nodes on a new canvas…",
    promptBtn: "Open in canvas",
    recentTitle: "My canvases",
    templatesTitle: "Featured workflow templates",
    templatesSub: "Proven multi-node workflows ready to clone into your workspace",
    searchPlaceholder: "Search canvases or projects…",
    tabsLabel: "Canvas scope",
    viewLabel: "View mode",
    catLabel: "Template category",
    tabs: {
      all: "Recent",
      mine: "Created by me",
      joined: "Shared with me",
      trash: "Trash",
    },
    categories: {
      all: "All",
      "short-film": "Short Film",
      commercial: "Commercial",
      character: "Character",
      comic: "Comic",
      visual: "Visual",
    },
    visibility: {
      public: "Public",
      team: "Team",
      private: "Private",
    },
    allowApply: "Reusable",
    nodesCount: (n: number) => `${n} nodes`,
    usesCount: (u: string) => `${u} uses`,
    useTemplate: "Use template",
    openCanvas: "Open",
    duplicate: "Duplicate",
    moveTrash: "Move to trash",
    restore: "Restore",
    deleteForever: "Delete",
    emptyTitle: "No matching canvases",
    emptyDesc: "Try another filter or create a new blank canvas above.",
    trashEmpty: "Trash is empty",
    trashHint: "Items in trash are permanently removed after 30 days.",
    statusCopied: (name: string) => `Duplicated "${name}"`,
    statusTrashed: (name: string) => `Moved "${name}" to trash`,
    statusRestored: (name: string) => `Restored "${name}"`,
  },
} as const;

export function CanvasHubPage() {
  const { locale } = useLocale();
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();

  const [prompt, setPrompt] = useState("");
  const [tab, setTab] = useState<CanvasTab>("all");
  const [view, setView] = useState<ViewMode>("grid");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<TemplateCategory>("all");
  const [canvases, setCanvases] = useState<UserCanvasItem[]>(INITIAL_USER_CANVASES);
  const [trashedIds, setTrashedIds] = useState<Set<string>>(() => new Set());
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((prev) => (prev === msg ? null : prev)), 2600);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = prompt.trim();
    if (!q) {
      navigate("/canvas/new");
      return;
    }
    navigate(`/canvas/new?prompt=${encodeURIComponent(q)}`);
  };

  const visibleCanvases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return canvases.filter((item) => {
      const inTrash = trashedIds.has(item.id);
      if (tab === "trash") {
        if (!inTrash) return false;
      } else {
        if (inTrash) return false;
        if (tab === "mine" && item.ownership !== "mine") return false;
        if (tab === "joined" && item.ownership !== "joined") return false;
      }
      if (!q) return true;
      return (
        item.name[lang].toLowerCase().includes(q) ||
        item.project[lang].toLowerCase().includes(q) ||
        item.tag[lang].toLowerCase().includes(q)
      );
    });
  }, [canvases, trashedIds, tab, query, lang]);

  const visibleTemplates = useMemo(() => {
    if (category === "all") return CANVAS_TEMPLATES;
    return CANVAS_TEMPLATES.filter((tpl) => tpl.category === category);
  }, [category]);

  const handleDuplicate = (item: UserCanvasItem) => {
    const copyItem: UserCanvasItem = {
      ...item,
      id: `${item.id}-copy-${Date.now()}`,
      ownership: "mine",
      name: {
        zh: `${item.name.zh}（副本）`,
        en: `${item.name.en} (Copy)`,
      },
      updatedAt: { zh: "刚刚", en: "Just now" },
    };
    setCanvases((prev) => [copyItem, ...prev]);
    showNotice(copy.statusCopied(item.name[lang]));
  };

  const handleTrash = (item: UserCanvasItem) => {
    setTrashedIds((prev) => new Set(prev).add(item.id));
    showNotice(copy.statusTrashed(item.name[lang]));
  };

  const handleRestore = (item: UserCanvasItem) => {
    setTrashedIds((prev) => {
      const next = new Set(prev);
      next.delete(item.id);
      return next;
    });
    showNotice(copy.statusRestored(item.name[lang]));
  };

  const handleDeleteForever = (item: UserCanvasItem) => {
    setCanvases((prev) => prev.filter((c) => c.id !== item.id));
    setTrashedIds((prev) => {
      const next = new Set(prev);
      next.delete(item.id);
      return next;
    });
  };

  const visibilityIcon = (v: UserCanvasItem["visibility"]) => {
    if (v === "public") return <Globe size={11} aria-hidden="true" />;
    if (v === "team") return <Users size={11} aria-hidden="true" />;
    return <Lock size={11} aria-hidden="true" />;
  };

  return (
    <div className={styles.root}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <Link to="/canvas/new" className={styles.newBtn}>
          <Plus size={16} aria-hidden="true" />
          {copy.newCanvas}
        </Link>
      </header>

      <div className={styles.promptBlock}>
        <form className={styles.promptCard} onSubmit={handleSubmit}>
          <Sparkles size={16} aria-hidden="true" />
          <input
            className={styles.promptInput}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={copy.promptPlaceholder}
          />
          <button type="submit" className={styles.promptBtn}>
            {copy.promptBtn}
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </form>
        <div className={styles.promptChips}>
          {QUICK_PROMPTS[lang].map((chip) => (
            <button
              key={chip}
              type="button"
              className={styles.promptChip}
              onClick={() => setPrompt(chip)}
            >
              <Wand2 size={12} aria-hidden="true" />
              <span>{chip}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.quickCards}>
        <Link to="/canvas/new" className={styles.quickCard}>
          <span className={styles.quickIcon} aria-hidden="true">
            <Plus size={18} />
          </span>
          <div className={styles.quickCopy}>
            <span className={styles.quickTitle}>{copy.newCanvas}</span>
            <span className={styles.quickDesc}>{copy.blankCreateDesc}</span>
          </div>
          <ArrowRight size={16} className={styles.quickArrow} aria-hidden="true" />
        </Link>

        <button
          type="button"
          className={styles.quickCard}
          onClick={() =>
            navigate(`/canvas/new?prompt=${encodeURIComponent(QUICK_PROMPTS[lang][0])}`)
          }
        >
          <span className={`${styles.quickIcon} ${styles.quickIconAi}`} aria-hidden="true">
            <Sparkles size={18} />
          </span>
          <div className={styles.quickCopy}>
            <span className={styles.quickTitle}>{copy.aiCreate}</span>
            <span className={styles.quickDesc}>{copy.aiCreateDesc}</span>
          </div>
          <ArrowRight size={16} className={styles.quickArrow} aria-hidden="true" />
        </button>
      </div>

      <section className={styles.section} aria-labelledby="my-canvases-heading">
        <div className={styles.sectionHead}>
          <h2 id="my-canvases-heading" className={styles.sectionTitle}>
            {copy.recentTitle}
          </h2>
          {notice ? (
            <span className={styles.notice} role="status">
              {notice}
            </span>
          ) : null}
        </div>

        <div className={styles.toolbar}>
          <SegmentedControl
            label={copy.tabsLabel}
            value={tab}
            onValueChange={(next) => setTab(next as CanvasTab)}
            options={(["all", "mine", "joined", "trash"] as const).map((value) => ({
              value,
              label: copy.tabs[value],
              accessory:
                value === "trash" && trashedIds.size > 0 ? (
                  <span className={styles.tabBadge}>{trashedIds.size}</span>
                ) : undefined,
            }))}
          />

          <div className={styles.toolbarEnd}>
            <label className={styles.searchBox}>
              <Search size={14} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
              />
            </label>

            <SegmentedControl
              label={copy.viewLabel}
              value={view}
              size="sm"
              onValueChange={(next) => setView(next as ViewMode)}
              options={[
                {
                  value: "grid",
                  ariaLabel: "Grid",
                  icon: <UseAnimIcon name="layouts-layout-grid" size={14} hoverPlay={false} aria-hidden="true" />,
                },
                {
                  value: "list",
                  ariaLabel: "List",
                  icon: <UseAnimIcon name="layouts-layout-list" size={14} hoverPlay={false} aria-hidden="true" />,
                },
              ]}
            />
          </div>
        </div>

        {tab === "trash" && trashedIds.size > 0 ? (
          <p className={styles.trashHint}>{copy.trashHint}</p>
        ) : null}

        {visibleCanvases.length === 0 ? (
          <div className={styles.emptyBox}>
            <p className={styles.emptyTitle}>
              {tab === "trash" ? copy.trashEmpty : copy.emptyTitle}
            </p>
            <p className={styles.emptyDesc}>
              {tab === "trash" ? copy.trashHint : copy.emptyDesc}
            </p>
          </div>
        ) : view === "grid" ? (
          <div className={styles.grid}>
            {visibleCanvases.map((item) => {
              const inTrash = trashedIds.has(item.id);
              return (
                <article key={item.id} className={styles.card}>
                  <Link to={`/canvas/${item.templateId}`} className={styles.coverLink}>
                    <div className={styles.cover}>
                      <img src={item.cover} alt="" loading="lazy" />
                      <span className={styles.tag}>{item.tag[lang]}</span>
                      <span className={styles.visBadge}>
                        {visibilityIcon(item.visibility)}
                        <span>{copy.visibility[item.visibility]}</span>
                      </span>
                    </div>
                  </Link>
                  <div className={styles.cardBody}>
                    <div className={styles.cardTitleRow}>
                      <Link to={`/canvas/${item.templateId}`} className={styles.cardTitleLink}>
                        <h3 className={styles.cardTitle}>{item.name[lang]}</h3>
                      </Link>
                    </div>
                    <p className={styles.cardDesc}>{item.desc[lang]}</p>
                    <div className={styles.cardProject}>
                      <FolderKanban size={12} aria-hidden="true" />
                      <span>{item.project[lang]}</span>
                      {item.allowApply ? (
                        <span className={styles.reusePill}>{copy.allowApply}</span>
                      ) : null}
                    </div>
                    <div className={styles.cardMeta}>
                      <span>
                        {copy.nodesCount(item.nodesCount)} · {item.updatedAt[lang]}
                      </span>
                      <div className={styles.cardActions}>
                        {inTrash ? (
                          <>
                            <button
                              type="button"
                              className={styles.iconBtn}
                              title={copy.restore}
                              aria-label={copy.restore}
                              onClick={() => handleRestore(item)}
                            >
                              <RotateCcw size={13} />
                            </button>
                            <button
                              type="button"
                              className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                              title={copy.deleteForever}
                              aria-label={copy.deleteForever}
                              onClick={() => handleDeleteForever(item)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className={styles.iconBtn}
                              title={copy.duplicate}
                              aria-label={copy.duplicate}
                              onClick={() => handleDuplicate(item)}
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              type="button"
                              className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                              title={copy.moveTrash}
                              aria-label={copy.moveTrash}
                              onClick={() => handleTrash(item)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className={styles.listTable}>
            {visibleCanvases.map((item) => {
              const inTrash = trashedIds.has(item.id);
              return (
                <div key={item.id} className={styles.listRow}>
                  <Link to={`/canvas/${item.templateId}`} className={styles.listMain}>
                    <img className={styles.listThumb} src={item.cover} alt="" loading="lazy" />
                    <div className={styles.listCopy}>
                      <span className={styles.listTitle}>{item.name[lang]}</span>
                      <span className={styles.listSub}>
                        {item.project[lang]} · {item.tag[lang]} · {copy.nodesCount(item.nodesCount)}
                      </span>
                    </div>
                  </Link>
                  <span className={styles.listBadge}>
                    {visibilityIcon(item.visibility)}
                    {copy.visibility[item.visibility]}
                  </span>
                  <span className={styles.listTime}>{item.updatedAt[lang]}</span>
                  <div className={styles.cardActions}>
                    {inTrash ? (
                      <>
                        <button
                          type="button"
                          className={styles.iconBtn}
                          title={copy.restore}
                          onClick={() => handleRestore(item)}
                        >
                          <RotateCcw size={13} />
                        </button>
                        <button
                          type="button"
                          className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                          title={copy.deleteForever}
                          onClick={() => handleDeleteForever(item)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className={styles.iconBtn}
                          title={copy.duplicate}
                          onClick={() => handleDuplicate(item)}
                        >
                          <Copy size={13} />
                        </button>
                        <button
                          type="button"
                          className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                          title={copy.moveTrash}
                          onClick={() => handleTrash(item)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className={styles.section} aria-labelledby="canvas-templates-heading">
        <div className={styles.sectionHead}>
          <div className={styles.sectionHeadCopy}>
            <h2 id="canvas-templates-heading" className={styles.sectionTitle}>
              {copy.templatesTitle}
            </h2>
            <p className={styles.sectionSub}>{copy.templatesSub}</p>
          </div>
          <SegmentedControl
            label={copy.catLabel}
            value={category}
            size="sm"
            onValueChange={(next) => setCategory(next as TemplateCategory)}
            options={(
              ["all", "short-film", "commercial", "character", "comic", "visual"] as const
            ).map((value) => ({
              value,
              label: copy.categories[value],
            }))}
          />
        </div>

        <div className={styles.grid}>
          {visibleTemplates.map((tpl) => (
            <Link key={tpl.id} to={`/canvas/${tpl.id}`} className={styles.card}>
              <div className={styles.cover}>
                <img src={tpl.cover} alt="" loading="lazy" />
                <span className={styles.tag}>{tpl.tag[lang]}</span>
                {tpl.uses ? (
                  <span className={styles.visBadge}>{copy.usesCount(tpl.uses)}</span>
                ) : null}
              </div>
              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{tpl.name[lang]}</h3>
                <p className={styles.cardDesc}>{tpl.desc[lang]}</p>
                <div className={styles.cardMeta}>
                  <span>
                    {tpl.author ? `${tpl.author} · ` : ""}
                    {copy.nodesCount(tpl.nodes.length)}
                  </span>
                  <span className={styles.useCta}>{copy.useTemplate} →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
