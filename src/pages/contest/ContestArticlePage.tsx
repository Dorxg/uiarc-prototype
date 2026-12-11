import type { CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Accordion } from "@/components/arc/accordion/accordion";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { Breadcrumb } from "@/components/arc/breadcrumb/breadcrumb";
import { Button } from "@/components/arc/button/button";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { useTip } from "../academy/useTip";
import academy from "../academy/AcademyCoursePage.module.css";
import { CONTESTS, CONTEST_POSTERS, contestRulesHref } from "./contestData";
import type { ContestArticle } from "./contestArticles";
import own from "./ContestArticlePage.module.css";

type Lang = "zh" | "en";

/** Per-element entrance delay, read by .enter in the page stylesheet. */
const at = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const UI = {
  zh: {
    back: "返回赛事季",
    crumbHome: "官方赛事",
    crumbDetail: "活动详情",
    crumbLabel: "面包屑",
    live: "进行中",
    upcoming: "即将开始",
    ended: "已结束",
    organizer: "主办方",
    share: "分享",
    shareCopied: "链接已复制",
    factsTitle: "活动信息",
    levelsTitle: "五级成长路径",
    related: "更多赛事",
    more: "全部赛事",
  },
  en: {
    back: "Back to season",
    crumbHome: "Contests",
    crumbDetail: "Details",
    crumbLabel: "Breadcrumb",
    live: "Live",
    upcoming: "Upcoming",
    ended: "Ended",
    organizer: "Organizer",
    share: "Share",
    shareCopied: "Link copied",
    factsTitle: "At a glance",
    levelsTitle: "Five growth levels",
    related: "More contests",
    more: "All contests",
  },
} as const;

// 图文详情页：复用学院课程详情的版式（封面 → 标题 → 正文，右侧信息卡 + 目录手风琴）。
export function ContestArticlePage({ id, article }: { id: string; article: ContestArticle }) {
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const ui = UI[lang];
  const navigate = useNavigate();
  const [tipNode, showTip] = useTip(academy.tip);

  const contest = CONTESTS.find((item) => item.id === id);
  if (!contest) return null;

  const poster = CONTEST_POSTERS[id];
  const name = contest.name[lang];
  const status = contest.status === "live" ? ui.live : contest.status === "upcoming" ? ui.upcoming : ui.ended;
  const goSeason = () => navigate("/contest");
  const related = CONTESTS.filter((item) => item.id !== id && CONTEST_POSTERS[item.id]);

  const join = () => window.open(article.joinHref, "_blank", "noopener,noreferrer");

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showTip(ui.shareCopied);
    } catch {
      /* 用户取消分享或剪贴板不可用，保持静默 */
    }
  };

  return (
    <div className={academy.page}>
      <div className={`${academy.topRow} ${own.fade}`}>
        <button type="button" className={academy.backLink} onClick={goSeason}>
          <UseAnimIcon name="arrows-arrow-left" size={16} hoverPlay={false} aria-hidden="true" />
          {ui.back}
        </button>
        <Breadcrumb
          ariaLabel={ui.crumbLabel}
          items={[
            { label: ui.crumbHome, onClick: goSeason },
            { label: ui.crumbDetail, onClick: () => navigate("/contest/all") },
            { label: name },
          ]}
        />
      </div>

      <div className={academy.layout}>
        <div className={academy.main}>
          <header className={academy.hero}>
            {poster ? (
              <div className={`${academy.cover} ${own.enter} ${own.coverZoom}`} style={at(0)}>
                <img src={poster} alt="" />
              </div>
            ) : null}

            <div className={`${academy.heroInfo} ${own.enter}`} style={at(100)}>
              <div className={academy.badgeRow}>
                <div className={academy.tagGroup}>
                  <Badge tone={contest.status === "live" ? "success" : "info"} pill>
                    {status}
                  </Badge>
                </div>
                <ul className={academy.meta}>
                  {article.facts.slice(0, 3).map((fact) => (
                    <li key={fact.text.zh}>
                      <UseAnimIcon name={fact.icon} size={15} hoverPlay={false} aria-hidden="true" />
                      {fact.text[lang]}
                    </li>
                  ))}
                </ul>
              </div>

              <h1 className={academy.title}>{name}</h1>

              <div className={academy.authorRow}>
                <div className={academy.mentorRow}>
                  <Avatar name={contest.sponsor[lang]} size="md" />
                  <span className={academy.mentorText}>
                    <span className={academy.mentorName}>{contest.sponsor[lang]}</span>
                    <span className={academy.mentorRole}>{ui.organizer}</span>
                  </span>
                </div>
                <div className={academy.actions}>
                  <Button size="md" variant="primary" onClick={join}>
                    {article.join[lang]}
                  </Button>
                  <Button size="md" variant="secondary" onClick={share}>
                    <UseAnimIcon name="tools-share" size={16} hoverPlay={false} aria-hidden="true" />
                    {ui.share}
                  </Button>
                </div>
              </div>

              <div className={academy.descBlock}>
                <p className={academy.desc}>{contest.brief[lang]}</p>
              </div>
            </div>
          </header>

          <div className={academy.intro}>
            {article.blocks.map((block, index) => (
              <section key={block.heading.zh} className={own.enter} style={at(200 + index * 80)}>
                <h2 className={index === 0 ? academy.introTitle : undefined}>{block.heading[lang]}</h2>
                {block.paragraphs?.map((paragraph) => (
                  <p key={paragraph.zh}>{paragraph[lang]}</p>
                ))}
                {block.items?.length ? (
                  <ul>
                    {block.items.map((item) => (
                      <li key={item.text.zh}>
                        {item.label ? <strong className={own.label}>{item.label[lang]}　</strong> : null}
                        {item.text[lang]}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {block.link ? (
                  <p>
                    <a className={own.link} href={block.link.href} target="_blank" rel="noreferrer">
                      {block.link.label[lang]}
                    </a>
                  </p>
                ) : null}
              </section>
            ))}
          </div>
        </div>

        <aside className={academy.side} aria-label={ui.factsTitle}>
          <section
            className={`${academy.sideBlock} ${academy.sideCard} ${own.enter}`}
            style={at(160)}
            aria-label={ui.factsTitle}
          >
            <h2 className={academy.sideTitle}>{ui.factsTitle}</h2>
            <ul className={academy.sideList}>
              {article.facts.map((fact) => (
                <li key={fact.text.zh}>
                  <UseAnimIcon name={fact.icon} size={16} hoverPlay={false} aria-hidden="true" />
                  {fact.text[lang]}
                </li>
              ))}
            </ul>
          </section>

          <div className={`${academy.sidePanel} ${own.enter}`} style={at(260)}>
            <section className={academy.sideBlock}>
              <h2 className={academy.sideTitle}>{ui.levelsTitle}</h2>
              <Accordion
                items={article.levels.map((level, index) => ({
                  title: (
                    <span className={academy.chapterTitle}>
                      <span className={academy.chapterNum}>{String(index + 1).padStart(2, "0")}</span>
                      <span className={academy.chapterName}>{level.name[lang]}</span>
                    </span>
                  ),
                  content: <p className={own.levelReward}>{level.reward[lang]}</p>,
                }))}
              />
            </section>
          </div>
        </aside>
      </div>

      {related.length ? (
        <section aria-labelledby="contest-related">
          <div className={academy.relatedHead}>
            <h2 id="contest-related" className={academy.relatedTitle}>
              {ui.related}
            </h2>
            <Button variant="ghost" size="sm" onClick={goSeason}>
              {ui.more}
              <UseAnimIcon name="arrows-chevron-right" size={14} hoverPlay={false} aria-hidden="true" />
            </Button>
          </div>
          <ul className={academy.related}>
            {related.map((item) => (
              <li key={item.id}>
                <Link to={contestRulesHref(item.id)} className={academy.relatedCard}>
                  <span className={academy.relatedCover}>
                    <img src={CONTEST_POSTERS[item.id]} alt="" loading="lazy" />
                  </span>
                  <span className={academy.relatedName}>{item.name[lang]}</span>
                  <span className={own.sponsorLabel}>{item.sponsor[lang]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tipNode}
    </div>
  );
}
