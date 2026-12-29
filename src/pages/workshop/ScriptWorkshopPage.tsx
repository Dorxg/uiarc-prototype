import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import { toast } from "@/components/arc/toast/toast";
import { useLocale } from "@/i18n/LocaleProvider";
import { SCRIPT_MODES, SCRIPT_TOOLS, WORKSHOP_PROJECTS } from "./workshopData";
import styles from "./workshop.module.css";

export function ScriptWorkshopPage() {
  const { locale } = useLocale();
  const lang = locale.startsWith("zh") ? "zh" : "en";

  const copy =
    lang === "zh"
      ? {
          title: "剧本创作",
          subtitle: "把脑海里的故事，写成下一步好戏",
          modes: "创作模式",
          tools: "剧本工具",
          projects: "我的项目",
          all: "全部",
          try: "开始",
        }
      : {
          title: "Script studio",
          subtitle: "Turn a story idea into the next shootable draft",
          modes: "Create modes",
          tools: "Script tools",
          projects: "My projects",
          all: "All",
          try: "Start",
        };

  const projects = WORKSHOP_PROJECTS.filter((item) => item.id === "p4" || item.href === "/script");

  return (
    <div className={styles.root}>
      <header className={styles.hero}>
        <div>
          <h1 className={styles.slogan}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="script-modes">
        <div className={styles.sectionHead}>
          <h2 id="script-modes" className={styles.sectionTitle}>
            {copy.modes}
          </h2>
        </div>
        <div className={styles.modeGrid}>
          {SCRIPT_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={styles.modeCard}
              onClick={() => toast(mode.title[lang])}
            >
              <span className={styles.modeTitle}>{mode.title[lang]}</span>
              <p className={styles.modeDesc}>{mode.desc[lang]}</p>
              <span className={styles.hotCta}>
                {copy.try} <ArrowRight size={12} aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="script-tools">
        <div className={styles.sectionHead}>
          <h2 id="script-tools" className={styles.sectionTitle}>
            {copy.tools}
          </h2>
        </div>
        <div className={styles.modeGrid}>
          {SCRIPT_TOOLS.map((tool) =>
            "href" in tool && tool.href ? (
              <Link key={tool.id} to={tool.href} className={styles.modeCard}>
                <span className={styles.modeTitle}>{tool.title[lang]}</span>
                <p className={styles.modeDesc}>{tool.desc[lang]}</p>
                <span className={styles.hotCta}>
                  {copy.try} <ArrowRight size={12} aria-hidden="true" />
                </span>
              </Link>
            ) : (
              <button
                key={tool.id}
                type="button"
                className={styles.modeCard}
                onClick={() => toast(tool.title[lang])}
              >
                <span className={styles.modeTitle}>{tool.title[lang]}</span>
                <p className={styles.modeDesc}>{tool.desc[lang]}</p>
                <span className={styles.hotCta}>
                  {copy.try} <ArrowRight size={12} aria-hidden="true" />
                </span>
              </button>
            ),
          )}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="script-projects">
        <div className={styles.sectionHead}>
          <h2 id="script-projects" className={styles.sectionTitle}>
            {copy.projects}
          </h2>
          <Link to="/space" className={styles.sectionLink}>
            {copy.all}
          </Link>
        </div>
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
            onClick={() => toast(lang === "zh" ? "导入/创建剧本（原型）" : "Import / create script (prototype)")}
          >
            <div className={`${styles.cover} ${styles.newCover}`}>
              <Plus size={22} aria-hidden="true" />
            </div>
            <div className={styles.cardBody}>
              <h3 className={styles.cardTitle}>{lang === "zh" ? "导入/创建剧本" : "Import / create"}</h3>
              <p className={styles.cardMeta}>{lang === "zh" ? "DOC · DOCX · MD · TXT" : "DOC · DOCX · MD · TXT"}</p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}

export default ScriptWorkshopPage;
