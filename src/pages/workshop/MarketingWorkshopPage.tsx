import { Link } from "react-router-dom";
import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { toast } from "@/components/arc/toast/toast";
import { useLocale } from "@/i18n/LocaleProvider";
import { MARKETING_MODES, WORKSHOP_PROJECTS } from "./workshopData";
import styles from "./workshop.module.css";

export function MarketingWorkshopPage() {
  const { locale } = useLocale();
  const lang = locale.startsWith("zh") ? "zh" : "en";

  const copy =
    lang === "zh"
      ? {
          title: "营销工坊",
          subtitle: "把商品与品牌诉求，变成可投放的图片与短片",
          create: "开始营销创作",
          modes: "创作入口",
          projects: "最近项目",
          all: "全部",
          try: "立即尝试",
        }
      : {
          title: "Marketing studio",
          subtitle: "Turn product briefs into ads, posters and short videos",
          create: "Start marketing",
          modes: "Entry points",
          projects: "Recent projects",
          all: "All",
          try: "Try now",
        };

  const projects = WORKSHOP_PROJECTS.filter((item) => item.id === "p2" || item.href === "/marketing");

  return (
    <div className={styles.root}>
      <header className={styles.hero}>
        <div>
          <h1 className={styles.slogan}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div>
          <Button
            type="button"
            variant="primary"
            onClick={() => toast.success(lang === "zh" ? "已进入营销对话（原型）" : "Opened marketing chat (prototype)")}
          >
            <Sparkles size={15} aria-hidden="true" />
            {copy.create}
          </Button>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="mkt-modes">
        <div className={styles.sectionHead}>
          <h2 id="mkt-modes" className={styles.sectionTitle}>
            {copy.modes}
          </h2>
        </div>
        <div className={styles.modeGrid}>
          {MARKETING_MODES.map((mode) => (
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

      <section className={styles.section} aria-labelledby="mkt-projects">
        <div className={styles.sectionHead}>
          <h2 id="mkt-projects" className={styles.sectionTitle}>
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
            onClick={() => toast(lang === "zh" ? "新建营销项目（原型）" : "New marketing project (prototype)")}
          >
            <div className={`${styles.cover} ${styles.newCover}`}>
              <Plus size={22} aria-hidden="true" />
            </div>
            <div className={styles.cardBody}>
              <h3 className={styles.cardTitle}>{lang === "zh" ? "新建项目" : "New project"}</h3>
              <p className={styles.cardMeta}>{lang === "zh" ? "从一句话卖点开始" : "Start from a pitch"}</p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}

export default MarketingWorkshopPage;
