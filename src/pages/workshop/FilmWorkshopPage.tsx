import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Clapperboard,
  FileText,
  FolderOpen,
  Globe2,
  Palette,
  Plus,
  Ratio,
  Upload,
} from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { toast } from "@/components/arc/toast/toast";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  DRAMA_FILTERS,
  DRAMA_POSTERS,
  WORKSHOP_PROJECTS,
} from "./workshopData";
import styles from "./workshop.module.css";

export function FilmWorkshopPage() {
  const { locale } = useLocale();
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const [tab, setTab] = useState<"upload" | "overseas">("upload");
  const [filter, setFilter] = useState<(typeof DRAMA_FILTERS)[number]["id"]>("all");
  const [optimize, setOptimize] = useState(true);

  const copy =
    lang === "zh"
      ? {
          slogan: "化繁为简，全域闭环",
          upload: "上传剧本",
          overseas: "出海/复刻",
          drop: "TXT · PDF · DOC · DOCX，30 万字以内，可直接拖入",
          paste: "粘贴文本",
          project: "所属项目",
          region: "地区",
          ratio: "短剧",
          style: "风格",
          optimize: "优化剧本格式",
          create: "立即创作",
          myProjects: "我的项目",
          all: "全部",
          hits: "爆款 AI 剧",
          empty: "暂无项目，上传剧本后会出现在这里。",
          created: "已进入创作流程（原型）",
        }
      : {
          slogan: "End-to-end, made simple",
          upload: "Upload script",
          overseas: "Overseas / clone",
          drop: "TXT · PDF · DOC · DOCX, up to 300k chars",
          paste: "Paste text",
          project: "Project",
          region: "Region",
          ratio: "Drama",
          style: "Style",
          optimize: "Normalize format",
          create: "Create now",
          myProjects: "My projects",
          all: "All",
          hits: "Hit AI dramas",
          empty: "No projects yet. Upload a script to start.",
          created: "Entered create flow (prototype)",
        };

  const projects = WORKSHOP_PROJECTS.filter((item) => item.href === "/film" || item.id === "p1");

  return (
    <div className={styles.root}>
      <header className={styles.hero}>
        <h1 className={styles.slogan}>{copy.slogan}</h1>

        <div className={styles.composer} role="region" aria-label={copy.upload}>
          <div className={styles.composerTabs} role="tablist">
            <button
              type="button"
              role="tab"
              className={styles.composerTab}
              aria-selected={tab === "upload"}
              onClick={() => setTab("upload")}
            >
              {copy.upload}
            </button>
            <button
              type="button"
              role="tab"
              className={styles.composerTab}
              aria-selected={tab === "overseas"}
              onClick={() => setTab("overseas")}
            >
              {copy.overseas}
            </button>
          </div>

          <div className={styles.composerBody}>
            <span className={styles.dropIcon} aria-hidden="true">
              {tab === "upload" ? <Upload size={22} /> : <Clapperboard size={22} />}
            </span>
            <div className={styles.composerActions}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => toast(lang === "zh" ? "选择剧本文件（原型）" : "Pick a script (prototype)")}
              >
                <Upload size={14} aria-hidden="true" />
                {copy.upload}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => toast(lang === "zh" ? "粘贴文本（原型）" : "Paste text (prototype)")}
              >
                <FileText size={14} aria-hidden="true" />
                {copy.paste}
              </Button>
            </div>
            <p className={styles.dropHint}>{copy.drop}</p>
          </div>

          <div className={styles.composerFoot}>
            <div className={styles.metaChips}>
              <button type="button" className={styles.metaChip}>
                <FolderOpen size={13} aria-hidden="true" />
                {copy.project}
              </button>
              <button type="button" className={styles.metaChip}>
                <Globe2 size={13} aria-hidden="true" />
                {copy.region}
              </button>
              <button type="button" className={styles.metaChip}>
                <Ratio size={13} aria-hidden="true" />
                {copy.ratio}
              </button>
              <button type="button" className={styles.metaChip}>
                <Palette size={13} aria-hidden="true" />
                {copy.style}
              </button>
            </div>
            <div className={styles.composerFootEnd}>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={optimize}
                  onChange={(e) => setOptimize(e.target.checked)}
                />
                {copy.optimize}
              </label>
              <Button type="button" variant="primary" onClick={() => toast.success(copy.created)}>
                {copy.create}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="film-projects">
        <div className={styles.sectionHead}>
          <h2 id="film-projects" className={styles.sectionTitle}>
            {copy.myProjects}
          </h2>
          <Link to="/space" className={styles.sectionLink}>
            {copy.all}
          </Link>
        </div>
        {projects.length === 0 ? (
          <div className={styles.empty}>{copy.empty}</div>
        ) : (
          <div className={styles.rail}>
            {projects.map((item) => (
              <Link key={item.id} to={item.href} className={styles.card}>
                <div className={styles.cover}>
                  <img src={item.cover} alt="" loading="lazy" />
                </div>
                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{item.name[lang]}</h3>
                  <p className={styles.cardMeta}>
                    {item.project[lang]} · {item.updatedAt[lang]}
                  </p>
                </div>
              </Link>
            ))}
            <button
              type="button"
              className={styles.card}
              onClick={() => toast(lang === "zh" ? "新建短剧项目（原型）" : "New drama project (prototype)")}
            >
              <div className={`${styles.cover} ${styles.newCover}`}>
                <Plus size={22} aria-hidden="true" />
              </div>
              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{lang === "zh" ? "新建项目" : "New project"}</h3>
                <p className={styles.cardMeta}>{lang === "zh" ? "从剧本开始" : "Start from a script"}</p>
              </div>
            </button>
          </div>
        )}
      </section>

      <section className={styles.section} aria-labelledby="film-hits">
        <div className={styles.sectionHead}>
          <h2 id="film-hits" className={styles.sectionTitle}>
            {copy.hits}
          </h2>
        </div>
        <div className={styles.filters} role="toolbar" aria-label={copy.hits}>
          {DRAMA_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.filter}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label[lang]}
            </button>
          ))}
        </div>
        <div className={styles.rail}>
          {DRAMA_POSTERS.map((item) => (
            <Link key={item.id} to={item.href} className={styles.card}>
              <div className={`${styles.cover} ${styles.poster}`}>
                <img src={item.cover} alt="" loading="lazy" />
                <span className={styles.badge}>{item.badge[lang]}</span>
              </div>
              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <p className={styles.cardMeta}>{item.genre[lang]}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default FilmWorkshopPage;
