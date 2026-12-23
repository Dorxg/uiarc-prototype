import { Fragment, useMemo, useRef, useState, type CSSProperties } from "react";
import { toast } from "@/components/arc/toast/toast";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/arc/button/button";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { CONTESTS, CONTEST_POSTERS } from "./contestData";
import { CONTEST_ARTICLES } from "./contestArticles";
import { ContestArticlePage } from "./ContestArticlePage";
import { CONTEST_RULES, type RulesPodium, type RulesSection } from "./contestRules";
import { COPY, type Lang } from "./ContestPage";
import styles from "./ContestRulesPage.module.css";

type Tab = "overview" | "rules";

const LAUREL_WREATH = new URL("../../assets/contest/laurel-wreath.svg", import.meta.url).href;

// 路由入口：配置了图文详情的赛事（如野生创作者）走学院式详情页，其余走 Higgsfield 式规则页。
export function ContestRulesPage() {
  const { id = "" } = useParams();
  const article = CONTEST_ARTICLES[id];
  return article ? <ContestArticlePage id={id} article={article} /> : <ContestRulesDefault />;
}

// 二级页：单个赛事的规则。结构参考 Higgsfield 赛事页：全幅英雄区 → 时间轴 → 概览 / 规则。
function ContestRulesDefault() {
  const { id = "" } = useParams();
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const [tab, setTab] = useState<Tab>("overview");
  const rulesRef = useRef<HTMLDivElement>(null);

  const contest = CONTESTS.find((item) => item.id === id);
  const rules = CONTEST_RULES[id];

  const overviewSections = useMemo(
    () => (rules ? rules.sections.filter((section) => section.overview && !section.podium) : []),
    [rules],
  );
  // 奖池：概览顶部用 Higgsfield 式领奖台展示，规则标签里仍是完整的奖励表。
  const podiumSection = useMemo(
    () => (rules ? rules.sections.find((section) => section.overview && section.podium) : undefined),
    [rules],
  );

  function openRules() {
    setTab("rules");
    window.requestAnimationFrame(() => {
      rulesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  if (!contest || !rules) {
    return (
      <div className={styles.page}>
        <div className={styles.inner}>
          <Link to="/contest/all" className={styles.back}>
            ← {copy.backList}
          </Link>
          <p className={styles.empty}>{copy.rulesNotFound}</p>
        </div>
      </div>
    );
  }

  const poster = CONTEST_POSTERS[contest.id];
  const name = contest.name[lang];
  const statusLabel =
    contest.status === "live"
      ? copy.rulesStatusLive
      : contest.status === "upcoming"
        ? copy.rulesStatusUpcoming
        : copy.rulesStatusEnded;

  return (
    <div className={styles.page} style={{ "--h": contest.hue } as CSSProperties}>
      <section className={styles.hero} aria-label={name}>
        {poster ? (
          <img className={styles.heroPoster} src={poster} alt="" />
        ) : (
          <div className={styles.heroFallback} aria-hidden="true" />
        )}
        <div className={styles.heroScrim} aria-hidden="true" />

        <div className={styles.heroInner}>
          <Link to="/contest" className={styles.back}>
            ← {copy.backSeason}
          </Link>

          <div className={styles.prizeHero}>
            <span className={styles.prizeHeroValue}>{rules.prizeHero[lang]}</span>
            <span className={styles.prizeHeroLabel}>{rules.prizeHeroLabel[lang]}</span>
          </div>

          <h1 className={styles.title}>{name}</h1>
          <p className={styles.tagline}>
            <strong>{rules.tagline[lang]}</strong>
            <span>{rules.taglineSub[lang]}</span>
            {rules.taglineNote ? <span>{rules.taglineNote[lang]}</span> : null}
          </p>

          <div className={styles.actions}>
            <Button
              className={styles.ctaPrimary}
              onClick={() => contest.status === "upcoming" ? toast(copy.tipNotStarted(name)) : toast.success(copy.tip(name))}
            >
              {rules.cta[lang]}
            </Button>
            <Button className={styles.ctaGhost} variant="secondary" onClick={openRules}>
              {copy.rulesRead}
            </Button>
          </div>
        </div>
      </section>

      <ol className={styles.timeline} aria-label={rules.period[lang]}>
        {rules.timeline.map((step) => (
          <li key={step.label.zh} className={styles.timelineStep} data-active={step.active || undefined}>
            <span className={styles.timelineDot} aria-hidden="true" />
            <span className={styles.timelineLabel}>{step.label[lang]}</span>
            <span className={styles.timelineDate}>{step.date[lang]}</span>
          </li>
        ))}
      </ol>

      <div className={styles.body} ref={rulesRef}>
        <div className={styles.tabs} role="tablist" aria-label={copy.rulesTitle}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "overview"}
            className={styles.tab}
            data-active={tab === "overview" || undefined}
            onClick={() => setTab("overview")}
          >
            {copy.rulesTabOverview}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "rules"}
            className={styles.tab}
            data-active={tab === "rules" || undefined}
            onClick={() => setTab("rules")}
          >
            {copy.rulesTabRules}
          </button>
          <span className={styles.statusChip}>{statusLabel}</span>
        </div>

        {tab === "overview" ? (
          <div className={styles.panel} role="tabpanel">
            {podiumSection?.podium ? (
              <RulesPodiumStage title={podiumSection.title[lang]} podium={podiumSection.podium} lang={lang} />
            ) : null}

            <div className={styles.overviewSplit} data-solo={rules.essentials ? undefined : ""}>
              <section className={styles.brief} aria-labelledby="contest-brief">
                <h2 id="contest-brief" className={styles.sectionTitle}>
                  {copy.rulesBrief}
                </h2>
                {rules.intro.map((paragraph) => (
                  <p key={paragraph.zh}>{paragraph[lang]}</p>
                ))}
              </section>

              {rules.essentials ? (
                <aside className={styles.essentials} aria-labelledby="contest-essentials">
                  <h2 id="contest-essentials" className={styles.essentialsTitle}>
                    {copy.rulesEssentials}
                  </h2>
                  <dl className={styles.essentialList}>
                    {rules.essentials.map((item) => (
                      <div key={item.label.zh} className={styles.essentialRow}>
                        <dt>{item.label[lang]}</dt>
                        <dd>{item.value[lang]}</dd>
                      </div>
                    ))}
                  </dl>
                  <Button className={styles.essentialsCta} variant="secondary" onClick={openRules}>
                    {copy.rulesRead}
                  </Button>
                </aside>
              ) : null}
            </div>

            <div className={styles.rulesStack}>
              {overviewSections.map((section, index) => (
                <RulesBlock key={section.title.zh} section={section} lang={lang} index={index} />
              ))}
            </div>

            {rules.pending ? <p className={styles.pending}>{rules.pending[lang]}</p> : null}

            <div className={styles.panelActions}>
              <Button
                className={styles.ctaPrimary}
                onClick={() => contest.status === "upcoming" ? toast(copy.tipNotStarted(name)) : toast.success(copy.tip(name))}
              >
                {rules.cta[lang]}
              </Button>
            </div>
          </div>
        ) : (
          <div className={styles.panel} role="tabpanel">
            {rules.sections.length > 3 ? (
              <nav className={styles.rulesNav} aria-label={copy.rulesTitle}>
                {rules.sections.map((section, index) => (
                  <a key={section.title.zh} href={`#rule-section-${index}`} className={styles.rulesNavPill}>
                    <span className={styles.rulesNavNum}>{String(index + 1).padStart(2, "0")}</span>
                    <span>{section.title[lang].replace(/^[一二三四五六七八九十]+、\s*|\d+\.\s*/, "")}</span>
                  </a>
                ))}
              </nav>
            ) : null}
            <div className={styles.rulesStack}>
              {rules.sections.map((section, index) => (
                <RulesBlock
                  key={section.title.zh}
                  id={`rule-section-${index}`}
                  section={section}
                  lang={lang}
                  index={index}
                />
              ))}
            </div>
            {rules.pending ? <p className={styles.pending}>{rules.pending[lang]}</p> : null}
          </div>
        )}
      </div>

    </div>
  );
}

function RulesBlock({
  section,
  lang,
  index,
  id,
}: {
  section: RulesSection;
  lang: Lang;
  index: number;
  id?: string;
}) {
  const itemCount = section.items?.length ?? 0;
  const allLead = itemCount >= 4 && section.items?.every((item) => Boolean(item.lead));
  const cleanTitle = section.title[lang].replace(/^[一二三四五六七八九十]+、\s*|\d+\.\s*/, "");

  return (
    <section id={id} className={styles.block}>
      <div className={styles.blockHead}>
        <span className={styles.blockIndex}>{String(index + 1).padStart(2, "0")}</span>
        <h3 className={styles.blockTitle}>{cleanTitle}</h3>
      </div>
      {section.lead ? <p className={styles.blockLead}>{section.lead[lang]}</p> : null}

      {section.table ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {section.table.head.map((cell, cellIdx) => (
                  <th key={cellIdx} scope="col">
                    {cell[lang]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell[lang]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {section.items?.length ? (
        <ul
          className={
            section.layout === "cards"
              ? styles.cardGrid
              : allLead
                ? styles.leadGrid
                : styles.list
          }
          data-cols={section.layout === "cards" && itemCount === 4 ? "2" : undefined}
        >
          {section.items.map((item, itemIdx) => (
            <li
              key={itemIdx}
              className={section.layout === "cards" ? styles.card : undefined}
              data-lead={item.lead ? "" : undefined}
            >
              {section.layout === "cards" ? (
                <span className={styles.cardNum}>{String(itemIdx + 1).padStart(2, "0")}</span>
              ) : null}
              {item.lead ? <strong className={styles.itemLead}>{item.lead[lang]}</strong> : null}
              {item.href ? (
                <a href={item.href} target="_blank" rel="noreferrer">
                  {item.text[lang]}
                </a>
              ) : (
                <span>{item.text[lang]}</span>
              )}
              {item.note ? <span className={styles.itemNote}>{item.note[lang]}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function RulesPodiumStage({ title, podium, lang }: { title: string; podium: RulesPodium; lang: Lang }) {
  return (
    <section className={styles.podium} style={{ "--laurel": `url(${LAUREL_WREATH})` } as CSSProperties}>
      <h3 className={styles.srOnly}>{title}</h3>

      <ol className={styles.stage}>
        {podium.places.map((place) => (
          <li key={place.label.zh} className={styles.place} data-tone={place.tone}>
            <span className={styles.light} aria-hidden="true">
              <span className={styles.lightColumn} />
              <span className={styles.lightBloom} />
              <span className={styles.lightCore} />
            </span>

            <div className={styles.placeBody}>
              <span className={styles.placeLabelRow}>
                <span className={`${styles.laurel} ${styles.laurelLeft}`} aria-hidden="true" />
                <span className={styles.placeLabel}>{place.label[lang]}</span>
                <span className={`${styles.laurel} ${styles.laurelRight}`} aria-hidden="true" />
              </span>
              <span className={styles.placeCopy}>
                <span className={styles.placeAmount}>{place.amount[lang]}</span>
                <span className={styles.placeCaption}>{place.caption[lang]}</span>
              </span>
              {place.note ? <span className={styles.placeNote}>{place.note[lang]}</span> : null}
            </div>

            <span className={styles.horizon} aria-hidden="true" />
          </li>
        ))}
      </ol>

      {podium.extras?.length ? (
        <div className={styles.extras}>
          {podium.extras.map((extra, index) => (
            <Fragment key={extra.label.zh}>
              {index > 0 ? <span className={styles.extraDivider} aria-hidden="true" /> : null}
              <div className={styles.extra}>
                <span className={styles.extraLabelRow}>
                  <span className={`${styles.laurel} ${styles.laurelSm} ${styles.laurelLeft}`} aria-hidden="true" />
                  <span className={styles.extraLabel}>{extra.label[lang]}</span>
                  <span className={`${styles.laurel} ${styles.laurelSm} ${styles.laurelRight}`} aria-hidden="true" />
                </span>
                <span className={styles.extraAmount}>{extra.amount[lang]}</span>
                <span className={styles.extraCaption}>{extra.caption[lang]}</span>
                {extra.note ? <span className={styles.extraNote}>{extra.note[lang]}</span> : null}
              </div>
            </Fragment>
          ))}
        </div>
      ) : null}

      {podium.perks?.length ? (
        <div className={styles.perks}>
          {podium.perksLabel ? <span className={styles.perksLabel}>{podium.perksLabel[lang]}</span> : null}
          <ul className={styles.perkList}>
            {podium.perks.map((perk) => (
              <li key={perk.text.zh} className={styles.perk}>
                <span className={styles.perkIcon} aria-hidden="true">
                  <UseAnimIcon name={perk.icon} size={14} hoverPlay={false} aria-hidden="true" />
                </span>
                {perk.text[lang]}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
