import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, FolderKanban, Plus } from "lucide-react";
import { toast } from "@/components/arc/toast/toast";
import { useLocale } from "@/i18n/LocaleProvider";
import { INITIAL_USER_CANVASES } from "./canvasData";
import {
  CANVAS_WORKSHOP_FILTERS,
  HOT_FEATURES,
} from "@/pages/workshop/workshopData";
import styles from "@/pages/workshop/workshop.module.css";

const PROJECTS = [
  { id: "default", zh: "默认项目", en: "Default project" },
  { id: "test", zh: "测试", en: "Test" },
] as const;

export function CanvasHubPage() {
  const { locale } = useLocale();
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const [projectId, setProjectId] = useState<(typeof PROJECTS)[number]["id"]>("default");
  const [filter, setFilter] = useState<(typeof CANVAS_WORKSHOP_FILTERS)[number]["id"]>("all");
  const [pickerOpen, setPickerOpen] = useState(false);

  const copy =
    lang === "zh"
      ? {
          title: "无限画布，自由创作",
          pickProject: "请选择项目",
          hot: "热门功能",
          tryNow: "立即尝试",
          projects: "项目",
          workshop: "创作工坊",
          untitled: "未命名画布",
          newCanvas: "新建画布",
          edited: "编辑于",
        }
      : {
          title: "Infinite canvas, freeform",
          pickProject: "Select a project",
          hot: "Popular tools",
          tryNow: "Try now",
          projects: "Projects",
          workshop: "Workshop",
          untitled: "Untitled canvas",
          newCanvas: "New canvas",
          edited: "Edited",
        };

  const currentProject = PROJECTS.find((item) => item.id === projectId) ?? PROJECTS[0];

  const canvases = useMemo(
    () =>
      INITIAL_USER_CANVASES.filter((item) => item.ownership === "mine").slice(0, 4),
    [],
  );

  return (
    <div className={styles.root}>
      <header className={styles.hero}>
        <h1 className={styles.slogan}>{copy.title}</h1>

        <div style={{ position: "relative" }}>
          <button
            type="button"
            className={styles.projectPick}
            aria-haspopup="listbox"
            aria-expanded={pickerOpen}
            onClick={() => setPickerOpen((open) => !open)}
          >
            <FolderKanban size={14} aria-hidden="true" />
            <span>{currentProject[lang] || copy.pickProject}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          {pickerOpen ? (
            <div
              role="listbox"
              aria-label={copy.pickProject}
              style={{
                position: "absolute",
                insetInline: 0,
                top: "calc(100% + 6px)",
                zIndex: 2,
                display: "grid",
                gap: 2,
                padding: 6,
                border: "1px solid color-mix(in oklab, var(--foreground) 12%, var(--border))",
                borderRadius: 14,
                background: "color-mix(in oklab, var(--card, var(--surface)) 92%, transparent)",
                backdropFilter: "blur(12px)",
              }}
            >
              {PROJECTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={item.id === projectId}
                  className={styles.metaChip}
                  style={{
                    justifyContent: "flex-start",
                    width: "100%",
                    borderRadius: 10,
                    background:
                      item.id === projectId
                        ? "color-mix(in oklab, var(--foreground) 8%, transparent)"
                        : "transparent",
                    color: "var(--foreground)",
                  }}
                  onClick={() => {
                    setProjectId(item.id);
                    setPickerOpen(false);
                  }}
                >
                  {item[lang]}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      <section className={styles.section} aria-labelledby="canvas-hot">
        <div className={styles.sectionHead}>
          <h2 id="canvas-hot" className={styles.sectionTitle}>
            {copy.hot}
          </h2>
        </div>
        <div className={styles.hotRail}>
          {HOT_FEATURES.map((item) => (
            <Link key={item.id} to={item.href} className={styles.hotCard}>
              <img className={styles.hotThumb} src={item.cover} alt="" loading="lazy" />
              <span className={styles.hotCopy}>
                <span className={styles.hotTitle}>{item.title[lang]}</span>
                <span className={styles.hotCta}>{copy.tryNow}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="canvas-projects">
        <div className={styles.sectionHead}>
          <h2 id="canvas-projects" className={styles.sectionTitle}>
            {copy.projects}
          </h2>
        </div>
        <div className={styles.rail}>
          <Link to="/canvas/new" className={styles.card}>
            <div className={`${styles.cover} ${styles.newCover}`}>
              <Plus size={22} aria-hidden="true" />
            </div>
            <div className={styles.cardBody}>
              <h3 className={styles.cardTitle}>{copy.newCanvas}</h3>
              <p className={styles.cardMeta}>{currentProject[lang]}</p>
            </div>
          </Link>
          {canvases.map((item) => (
            <Link key={item.id} to={`/canvas/${item.templateId}`} className={styles.card}>
              <div className={styles.cover}>
                <img src={item.cover} alt="" loading="lazy" />
              </div>
              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{item.name[lang] || copy.untitled}</h3>
                <p className={styles.cardMeta}>
                  {item.project[lang]} · {copy.edited} {item.updatedAt[lang]}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="canvas-workshop">
        <div className={styles.sectionHead}>
          <h2 id="canvas-workshop" className={styles.sectionTitle}>
            {copy.workshop}
          </h2>
        </div>
        <div className={styles.filters} role="toolbar" aria-label={copy.workshop}>
          {CANVAS_WORKSHOP_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.filter}
              aria-pressed={filter === item.id}
              onClick={() => {
                setFilter(item.id);
                toast(item.label[lang]);
              }}
            >
              {item.label[lang]}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default CanvasHubPage;
