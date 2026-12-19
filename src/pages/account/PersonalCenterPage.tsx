import { useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { RECENT_FEED } from "@/pages/home/recent-feed";
import styles from "./PersonalCenterPage.module.css";

type Tab = "published" | "liked";
type Kind = "all" | "drama" | "video" | "article";

const PUBLISHED_KINDS = ["drama", "video", "article"] as const;
const LIKED_KINDS = ["video", "drama"] as const;

const PUBLISHED = RECENT_FEED.slice(0, 3).map((item, index) => ({
  id: `pub-${index}`,
  title: item.title,
  art: item.poster,
  likes: 1,
  kind: PUBLISHED_KINDS[index],
}));

const LIKED = RECENT_FEED.slice(1, 3).map((item, index) => ({
  id: `like-${index}`,
  title: item.title,
  art: item.poster,
  likes: index + 1,
  kind: LIKED_KINDS[index],
}));

/** Wide cinematic still. The feed's first poster is a centered mark and crops into a blob. */
const COVER = `${import.meta.env.BASE_URL}assets/academy/hero-poster.jpg`;

export function PersonalCenterPage() {
  const { t, locale } = useLocale();
  const zh = locale.startsWith("zh");
  const [tab, setTab] = useState<Tab>("published");
  const [kind, setKind] = useState<Kind>("all");
  const [cover, setCover] = useState<string | undefined>(COVER);
  const coverInput = useRef<HTMLInputElement>(null);

  const onCoverPick = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    setCover(URL.createObjectURL(file));
  };

  const items = (tab === "published" ? PUBLISHED : LIKED).filter((item) => kind === "all" || item.kind === kind);
  const stats = useMemo(
    () => [
      { label: zh ? "已发布" : "Published", value: PUBLISHED.length },
      { label: zh ? "获赞" : "Likes", value: 1 },
      { label: zh ? "复用" : "Reuses", value: 0 },
      { label: zh ? "浏览" : "Views", value: 0 },
    ],
    [zh],
  );

  return (
    <div className={styles.page}>
      <div className={styles.bannerWrap}>
        <div className={styles.banner} aria-hidden="true">
          {cover ? <img className={styles.bannerArt} src={cover} alt="" decoding="async" /> : null}
        </div>
        <div className={styles.bannerActions}>
          <input
            ref={coverInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              onCoverPick(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <button type="button" className={styles.bannerBtn} onClick={() => coverInput.current?.click()}>
            <UseAnimIcon name="documents-folder" size={14} hoverPlay={false} aria-hidden="true" />
            {zh ? "更换背景" : "Change cover"}
          </button>
          {cover !== COVER ? (
            <button type="button" className={styles.bannerBtn} onClick={() => setCover(COVER)}>
              {zh ? "恢复默认" : "Reset"}
            </button>
          ) : null}
        </div>
      </div>

      <div className={styles.layout}>
        <aside className={styles.profile} aria-label={zh ? "个人资料" : "Profile"}>
          <div className={styles.avatarRing}>
            <Avatar name={t.account.name} size="xl" />
            <Badge className={styles.level} tone="info" size="sm" pill>
              Lv.1
            </Badge>
          </div>

          <div className={styles.identity}>
            <h1 className={styles.name}>{t.account.name}</h1>
            <p className={styles.handle}>@{t.account.name.replace(/\s+/g, "").toLowerCase()}</p>
          </div>

          <ul className={styles.stats} aria-label={zh ? "创作数据" : "Stats"}>
            {stats.map((stat) => (
              <li key={stat.label} className={styles.stat}>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </li>
            ))}
          </ul>

          <Button className={styles.edit} variant="primary" size="md">
            {zh ? "编辑资料" : "Edit profile"}
          </Button>

          <p className={styles.bio}>
            {zh ? "AI 创作者 · 跳跃视界。每一个故事，都值得一帧画面。" : "AI creator on UIArc. Every story deserves a frame."}
          </p>

          <ul className={styles.facts}>
            <li>
              <UseAnimIcon name="schedule-calendar" size={14} aria-hidden="true" />
              {zh ? "2026 年 12 月加入" : "Member since Dec 2026"}
            </li>
          </ul>
        </aside>

        <section className={styles.works} aria-label={zh ? "作品" : "Works"}>
          <SegmentedControl
            className={styles.tabs}
            size="sm"
            label={zh ? "作品分类" : "Works"}
            value={tab}
            onValueChange={(next) => setTab(next as Tab)}
            options={[
              { value: "published", label: zh ? "我的发布" : "Published" },
              { value: "liked", label: zh ? "我的点赞" : "Liked" },
            ]}
          />

          <h2 className={styles.sectionTitle}>
            {tab === "published" ? (zh ? "我的发布" : "Published") : zh ? "我的点赞" : "Liked"}
            <span className={styles.count}>{items.length}</span>
          </h2>

          {tab === "published" ? (
            <SegmentedControl
              className={styles.kindTabs}
              size="sm"
              label={zh ? "作品类型" : "Work type"}
              value={kind}
              onValueChange={(next) => setKind(next as Kind)}
              options={[
                { value: "all", label: zh ? "全部" : "All" },
                { value: "drama", label: zh ? "短剧" : "Drama" },
                { value: "video", label: zh ? "视频" : "Video" },
                { value: "article", label: zh ? "图文" : "Article" },
              ]}
            />
          ) : null}

          {items.length === 0 ? (
            <EmptyState
              title={zh ? "暂无内容" : "Nothing here yet"}
              description={zh ? "发布或点赞的画布会出现在这里。" : "Canvases you publish or like show up here."}
            />
          ) : (
            <div className={styles.grid}>
              {items.map((item, index) => (
                <button key={item.id} type="button" className={styles.card} aria-label={item.title}>
                  <span className={styles.cover}>
                    <img src={item.art} alt="" loading="lazy" decoding="async" />
                    {tab === "published" && index === 0 ? (
                      <Badge className={styles.pin} size="sm" pill icon={<UseAnimIcon name="tools-heart" size={12} aria-hidden="true" />}>
                        {zh ? "置顶" : "Pinned"}
                      </Badge>
                    ) : null}
                  </span>
                  <span className={styles.cardMeta}>
                    <span className={styles.cardName}>{item.title}</span>
                    <span className={styles.likes}>
                      <UseAnimIcon name="tools-heart" size={12} aria-hidden="true" />
                      {item.likes}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default PersonalCenterPage;
