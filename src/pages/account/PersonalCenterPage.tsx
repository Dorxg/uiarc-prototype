import { useMemo, useState } from "react";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { RECENT_FEED } from "@/pages/home/recent-feed";
import styles from "./PersonalCenterPage.module.css";

type Tab = "published" | "liked";

const PUBLISHED = RECENT_FEED.slice(0, 1).map((item, index) => ({
  id: `pub-${index}`,
  title: item.title,
  art: item.poster,
  likes: 1,
}));

const LIKED = RECENT_FEED.slice(1, 3).map((item, index) => ({
  id: `like-${index}`,
  title: item.title,
  art: item.poster,
  likes: index + 1,
}));

export function PersonalCenterPage() {
  const { t, locale } = useLocale();
  const zh = locale.startsWith("zh");
  const [tab, setTab] = useState<Tab>("published");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const items = tab === "published" ? PUBLISHED : LIKED;
  const stats = useMemo(
    () => [
      { label: zh ? "已发布画布" : "Published", value: PUBLISHED.length },
      { label: zh ? "累计获赞" : "Likes", value: 1 },
      { label: zh ? "画布复用次数" : "Reuses", value: 0 },
      { label: zh ? "画布浏览次数" : "Views", value: 0 },
    ],
    [zh],
  );

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroTop}>
          <div className={styles.avatarWrap}>
            <span className={styles.avatar}>{t.account.name.slice(0, 1)}</span>
            <button type="button" className={styles.changeAvatar}>
              {zh ? "更换头像" : "Edit"}
            </button>
          </div>
          <div className={styles.identity}>
            <h1 className={styles.name}>{t.account.name}</h1>
          </div>
        </div>
        <ul className={styles.stats} aria-label={zh ? "创作数据" : "Stats"}>
          {stats.map((stat) => (
            <li key={stat.label} className={styles.stat}>
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.toolbar}>
        <div className={styles.tabs}>
          <button
            type="button"
            className={styles.tab}
            data-active={tab === "published"}
            onClick={() => setTab("published")}
          >
            {zh ? `我的发布 ${PUBLISHED.length}` : `Published ${PUBLISHED.length}`}
          </button>
          <button
            type="button"
            className={styles.tab}
            data-active={tab === "liked"}
            onClick={() => setTab("liked")}
          >
            {zh ? `我的点赞 ${LIKED.length}` : `Liked ${LIKED.length}`}
          </button>
        </div>
        <div className={styles.range}>
          <input type="date" value={start} onChange={(event) => setStart(event.target.value)} aria-label={zh ? "开始时间" : "Start"} />
          <span>-</span>
          <input type="date" value={end} onChange={(event) => setEnd(event.target.value)} aria-label={zh ? "结束时间" : "End"} />
        </div>
      </div>

      {items.length === 0 ? (
        <p className={styles.empty}>{zh ? "暂无内容" : "Nothing here yet"}</p>
      ) : (
        <div className={styles.grid}>
          {items.map((item) => (
            <button key={item.id} type="button" className={styles.card} aria-label={item.title}>
              <span className={styles.cover}>
                <img src={item.art} alt="" loading="lazy" decoding="async" />
              </span>
              <span className={styles.cardMeta}>
                <span className={styles.cardAvatar}>{t.account.name.slice(0, 1)}</span>
                <span className={styles.cardName}>{t.account.name}</span>
                <span className={styles.likes}>
                  <UseAnimIcon name="tools-heart" size={12} aria-hidden="true" />
                  {item.likes}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default PersonalCenterPage;
