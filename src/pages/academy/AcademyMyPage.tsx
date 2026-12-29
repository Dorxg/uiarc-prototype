import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/arc/button/button";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { RECENT_WATCHES, SAVED_COURSES, academyImg, resolveCourse } from "./academyData";
import { COPY, type Lang } from "./academyCopy";
import { getUnlockedCourseKeys } from "./academyUnlock";
import { AcademyAvatar, VerifiedMark } from "./AcademyPlazaPage";
import styles from "./AcademyPage.module.css";
import course from "./AcademyCoursePage.module.css";

interface MyCourse {
  href: string;
  title: string;
  cover: string;
  mentor?: string;
  progress?: number;
}

function readUnlocked(): MyCourse[] {
  return getUnlockedCourseKeys().flatMap((key) => {
    const detail = resolveCourse(key);
    /* Unknown keys resolve to the demo course; only list ones that still exist. */
    if (detail.key !== key) return [];
    const href = `/academy/course?c=${key}`;
    return [
      {
        href,
        title: detail.title,
        cover: detail.cover,
        mentor: detail.mentor?.name,
        progress: RECENT_WATCHES.find((item) => item.href === href)?.progress,
      },
    ];
  });
}

const DEMO_UNLOCKED: MyCourse[] = RECENT_WATCHES.slice(0, 3);

/** 我的课程：已解锁的课程 + 我看过的 / 我的收藏. */
export function AcademyMyPage() {
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const [unlocked] = useState(readUnlocked);
  const [demoUnlocked, setDemoUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<"history" | "favorites">("history");
  const shownUnlocked = demoUnlocked ? DEMO_UNLOCKED : unlocked;

  return (
    <div className={`${course.page} ${styles.plaza}`}>
      <div className={styles.plazaTop}>
        <button type="button" className={styles.plazaBack} aria-label={copy.back} onClick={() => navigate("/academy")}>
          <UseAnimIcon name="arrows-arrow-left" size={18} hoverPlay={false} aria-hidden="true" />
        </button>
        <h1 className={styles.plazaTitle}>{copy.myTitle}</h1>
      </div>

      <section aria-labelledby="academy-my-unlocked">
        <header className={styles.classGroupHead}>
          <h2 id="academy-my-unlocked" className={styles.classGroupTitle}>
            {copy.unlockedTitle}
          </h2>
          <span className={styles.classGroupCount}>{copy.courseCount(shownUnlocked.length)}</span>
          <button
            type="button"
            className={styles.myDemoToggle}
            aria-pressed={demoUnlocked}
            onClick={() => setDemoUnlocked((on) => !on)}
          >
            {demoUnlocked
              ? lang === "zh"
                ? "演示：有内容"
                : "Demo: filled"
              : lang === "zh"
                ? "演示：空状态"
                : "Demo: empty"}
          </button>
        </header>
        {shownUnlocked.length ? (
          <CourseGrid items={shownUnlocked} progressLabel={copy.historyProgress} />
        ) : (
          <div className={styles.myEmpty}>
            <p>{copy.unlockedEmpty}</p>
            <Button type="button" variant="secondary" size="sm" onClick={() => navigate("/academy/courses")}>
              {copy.unlockedBrowse}
            </Button>
          </div>
        )}
      </section>

      <section aria-label={copy.myTitle}>
        <div className={styles.myTabs}>
          <SegmentedControl
            size="sm"
            label={copy.myTitle}
            value={activeTab}
            onValueChange={(next) => setActiveTab(next as "history" | "favorites")}
            options={[
              { value: "history", label: `${copy.historyTitle} ${RECENT_WATCHES.length}` },
              { value: "favorites", label: `${copy.favoritesTitle} ${SAVED_COURSES.length}` },
            ]}
          />
        </div>

        {activeTab === "history" ? (
          <CourseGrid items={RECENT_WATCHES} progressLabel={copy.historyProgress} />
        ) : SAVED_COURSES.length ? (
          <CourseGrid items={SAVED_COURSES} progressLabel={copy.historyProgress} />
        ) : (
          <div className={styles.myEmpty}>
            <p>{copy.favoritesEmpty}</p>
          </div>
        )}
      </section>
    </div>
  );
}

function CourseGrid({ items, progressLabel }: { items: MyCourse[]; progressLabel: (pct: number) => string }) {
  return (
    <ul className={styles.classGrid}>
      {items.map((item) => {
        const pct = item.progress === undefined ? undefined : Math.round(item.progress * 100);
        return (
          <li key={item.href}>
            <Link to={item.href} className={styles.classCard}>
              <span className={styles.classCover}>
                <img src={academyImg(item.cover)} alt="" loading="lazy" />
                {pct !== undefined ? (
                  <span className={styles.historyBar} aria-hidden="true">
                    <span style={{ width: `${pct}%` }} />
                  </span>
                ) : null}
              </span>
              <span className={styles.classMeta}>
                <span className={styles.classTitle}>{item.title}</span>
                {item.mentor || pct !== undefined ? (
                  <span className={styles.classMentorRow}>
                    {item.mentor ? (
                      <>
                        <span className={styles.verifiedAvatar}>
                          <AcademyAvatar name={item.mentor} size="sm" />
                          <VerifiedMark />
                        </span>
                        <span className={styles.classMentor}>{item.mentor}</span>
                      </>
                    ) : null}
                    {pct !== undefined ? (
                      <span className={`${styles.classMentor} ${styles.historyProgress}`}>{progressLabel(pct)}</span>
                    ) : null}
                  </span>
                ) : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
