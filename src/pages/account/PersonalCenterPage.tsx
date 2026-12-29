import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Eye, Globe, Plus, UserCheck, UserPlus, X } from "lucide-react";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { RECENT_FEED } from "@/pages/home/recent-feed";
import { Button } from "@/components/arc/button/button";
import styles from "./PersonalCenterPage.module.css";

type Kind = "all" | "drama" | "video" | "article";
type ViewMode = "owner" | "visitor";
type SocialPlatform = "x" | "douyin" | "xiaohongshu" | "bilibili" | "youtube" | "website";

interface SocialLink {
  id: string;
  platform: SocialPlatform;
  value: string;
}

const SOCIAL_PLATFORMS: { id: SocialPlatform; zh: string; en: string; placeholder: string }[] = [
  { id: "x", zh: "X", en: "X", placeholder: "@handle" },
  { id: "douyin", zh: "抖音", en: "Douyin", placeholder: "抖音号或主页链接" },
  { id: "xiaohongshu", zh: "小红书", en: "RedNote", placeholder: "小红书号或主页链接" },
  { id: "bilibili", zh: "B站", en: "Bilibili", placeholder: "B站 UID 或主页链接" },
  { id: "youtube", zh: "YouTube", en: "YouTube", placeholder: "@channel" },
  { id: "website", zh: "个人网站", en: "Website", placeholder: "https://..." },
];

const ACHIEVEMENTS = [
  {
    id: "first-publish",
    image: `${import.meta.env.BASE_URL}assets/badges/badge-first-publish.png?v=2`,
    hue: 48,
    zh: "首作发布",
    en: "First Publish",
    descZh: "完成首个公开发布的 AI 作品",
    descEn: "Published your first public AI work",
  },
  {
    id: "drama-star",
    image: `${import.meta.env.BASE_URL}assets/badges/badge-drama-star.png?v=2`,
    hue: 285,
    zh: "短剧新星",
    en: "Drama Star",
    descZh: "短剧频道精选创作者",
    descEn: "Featured creator in Short Drama",
  },
  {
    id: "early-creator",
    image: `${import.meta.env.BASE_URL}assets/badges/badge-early-pioneer.png?v=2`,
    hue: 195,
    zh: "早期先锋",
    en: "Early Pioneer",
    descZh: "2026 首批入驻创作者",
    descEn: "2026 founding creator cohort",
  },
] as const;

const PUBLISHED_KINDS = ["drama", "video", "article"] as const;

const PUBLISHED = RECENT_FEED.slice(0, 3).map((item, index) => ({
  id: `pub-${index}`,
  title: item.title,
  art: item.poster,
  likes: 1,
  kind: PUBLISHED_KINDS[index],
}));

const LIKED = RECENT_FEED.slice(3, 7).map((item, index) => ({
  id: `liked-${index}`,
  title: item.title,
  art: item.poster,
  likes: 12 + index * 7,
}));

/** Wide cinematic still. The feed's first poster is a centered mark and crops into a blob. */
const COVER = `${import.meta.env.BASE_URL}assets/academy/hero-poster.jpg`;

export function PersonalCenterPage() {
  const { t, locale } = useLocale();
  const navigate = useNavigate();
  const zh = locale.startsWith("zh");
  const [kind, setKind] = useState<Kind>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("owner");
  const [followed, setFollowed] = useState(false);
  const [cover, setCover] = useState<string | undefined>(COVER);
  const coverInput = useRef<HTMLInputElement>(null);
  const avatarInput = useRef<HTMLInputElement>(null);
  const [profileName, setProfileName] = useState(t.account.name);
  const [profileHandle, setProfileHandle] = useState(t.account.name.replace(/\s+/g, "").toLowerCase());
  const [profileBio, setProfileBio] = useState(
    zh ? "AI 创作者 · 跳跃视界。每一个故事，都值得一帧画面。" : "AI creator on UIArc. Every story deserves a frame.",
  );
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState(profileName);
  const [draftHandle, setDraftHandle] = useState(profileHandle);
  const [draftBio, setDraftBio] = useState(profileBio);
  const [draftAvatar, setDraftAvatar] = useState<string | undefined>(avatarUrl);
  const [socials, setSocials] = useState<SocialLink[]>([]);
  const [addingSocial, setAddingSocial] = useState(false);
  const [socialPlatform, setSocialPlatform] = useState<SocialPlatform>("x");
  const [socialValue, setSocialValue] = useState("");
  const isOwner = viewMode === "owner";

  const openEdit = () => {
    setDraftName(profileName);
    setDraftHandle(profileHandle);
    setDraftBio(profileBio);
    setDraftAvatar(avatarUrl);
    setEditOpen(true);
  };

  const saveEdit = () => {
    const nextName = draftName.trim() || profileName;
    const nextHandle = draftHandle.trim().replace(/^@+/, "") || profileHandle;
    setProfileName(nextName);
    setProfileHandle(nextHandle);
    setProfileBio(draftBio.trim());
    setAvatarUrl(draftAvatar);
    setEditOpen(false);
  };

  const onAvatarPick = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    setDraftAvatar(URL.createObjectURL(file));
  };

  const addSocial = () => {
    const trimmed = socialValue.trim();
    if (!trimmed) return;
    setSocials((prev) => [...prev, { id: `${socialPlatform}-${Date.now()}`, platform: socialPlatform, value: trimmed }]);
    setSocialValue("");
    setAddingSocial(false);
  };

  const removeSocial = (id: string) => {
    setSocials((prev) => prev.filter((item) => item.id !== id));
  };

  const onCoverPick = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    setCover(URL.createObjectURL(file));
  };

  const items = PUBLISHED.filter((item) => kind === "all" || item.kind === kind);
  const stats = useMemo(
    () => [
      { label: zh ? "已发布" : "Published", value: PUBLISHED.length },
      { label: zh ? "浏览" : "Views", value: 0 },
      { label: zh ? "获赞" : "Likes", value: 1 },
      { label: zh ? "复用" : "Reuses", value: 0 },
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
          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-active={!isOwner || undefined}
            onClick={() => {
              setViewMode((prev) => (prev === "owner" ? "visitor" : "owner"));
              setAddingSocial(false);
            }}
          >
            <Eye size={14} aria-hidden="true" />
            {isOwner
              ? zh ? "切换游客视角" : "Visitor view"
              : zh ? "返回本人视角" : "Owner view"}
          </Button>
          {isOwner ? (
            <>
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
              <Button type="button" variant="secondary" size="sm" onClick={() => coverInput.current?.click()}>
                <UseAnimIcon name="documents-folder" size={14} hoverPlay={false} aria-hidden="true" />
                {zh ? "更换背景" : "Change cover"}
              </Button>
              {cover !== COVER ? (
                <Button type="button" variant="secondary" size="sm" onClick={() => setCover(COVER)}>
                  {zh ? "恢复默认" : "Reset"}
                </Button>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      <div className={styles.layout}>
        <aside className={styles.profile} aria-label={zh ? "个人资料" : "Profile"}>
          <div className={styles.avatarRing}>
            {avatarUrl ? (
              <img className={styles.avatarCustom} src={avatarUrl} alt={profileName} />
            ) : (
              <Avatar name={profileName} size="xl" />
            )}
            <Badge className={styles.level} tone="info" size="sm" pill>
              Lv.1
            </Badge>
          </div>

          <div className={styles.identity}>
            <h1 className={styles.name}>{profileName}</h1>
            <p className={styles.handle}>@{profileHandle}</p>
          </div>

          <ul className={styles.stats} aria-label={zh ? "创作数据" : "Stats"}>
            {stats.map((stat) => (
              <li key={stat.label} className={styles.stat}>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </li>
            ))}
          </ul>

          {isOwner ? (
            <Button className={styles.edit} variant="primary" size="md" onClick={openEdit}>
              {zh ? "编辑资料" : "Edit profile"}
            </Button>
          ) : (
            <Button
              className={styles.edit}
              variant={followed ? "secondary" : "primary"}
              size="md"
              onClick={() => setFollowed((prev) => !prev)}
            >
              {followed ? <UserCheck size={15} aria-hidden="true" /> : <UserPlus size={15} aria-hidden="true" />}
              {followed ? (zh ? "已关注" : "Following") : zh ? "关注" : "Follow"}
            </Button>
          )}

          <p className={styles.bio}>
            {profileBio || (zh ? "这个人很神秘，还没有填写简介。" : "No bio yet.")}
          </p>

          <ul className={styles.facts}>
            <li>
              <UseAnimIcon name="schedule-calendar" size={14} aria-hidden="true" />
              {zh ? "2026 年 12 月加入" : "Member since Dec 2026"}
            </li>
          </ul>

          <div className={styles.achievements} aria-label={zh ? "徽章与奖杯" : "Badges & trophies"}>
            <div className={styles.socialsHead}>
              <span className={styles.socialsTitle}>{zh ? "徽章与奖杯" : "Badges & Trophies"}</span>
              <span className={styles.achievementCount}>{ACHIEVEMENTS.length}</span>
            </div>
            <ul className={styles.achievementList}>
              {ACHIEVEMENTS.map((item) => (
                <li
                  key={item.id}
                  className={styles.achievementBadge}
                  style={{ "--badge-hue": item.hue } as React.CSSProperties}
                  title={zh ? item.descZh : item.descEn}
                >
                  <span className={styles.achievementThumb}>
                    <img
                      className={styles.achievementImg}
                      src={item.image}
                      alt={zh ? item.zh : item.en}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className={styles.achievementLabel}>{zh ? item.zh : item.en}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.socials} aria-label={zh ? "社交媒体" : "Social links"}>
            <div className={styles.socialsHead}>
              <span className={styles.socialsTitle}>{zh ? "社交媒体" : "Socials"}</span>
            </div>

            {socials.length > 0 ? (
              <>
                <ul className={styles.socialList}>
                  {socials.map((item) => {
                    const meta = SOCIAL_PLATFORMS.find((p) => p.id === item.platform);
                    return (
                      <li key={item.id} className={styles.socialChip}>
                        <Globe size={12} className={styles.socialChipIcon} aria-hidden="true" />
                        <span className={styles.socialChipPlatform}>{meta ? (zh ? meta.zh : meta.en) : item.platform}</span>
                        <span className={styles.socialChipValue}>{item.value}</span>
                        {isOwner ? (
                          <button
                            type="button"
                            className={styles.socialChipRemove}
                            aria-label={zh ? "移除链接" : "Remove link"}
                            onClick={() => removeSocial(item.id)}
                          >
                            <X size={12} aria-hidden="true" />
                          </button>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
                {isOwner && !addingSocial ? (
                  <button
                    type="button"
                    className={styles.socialEmptyBtn}
                    onClick={() => setAddingSocial(true)}
                  >
                    <Plus size={14} aria-hidden="true" />
                    {zh ? "继续添加社交媒体" : "Add another link"}
                  </button>
                ) : null}
              </>
            ) : isOwner && !addingSocial ? (
              <button
                type="button"
                className={styles.socialEmptyBtn}
                onClick={() => setAddingSocial(true)}
              >
                <Plus size={14} aria-hidden="true" />
                {zh ? "添加社交媒体账号或主页" : "Add social account or link"}
              </button>
            ) : !isOwner ? (
              <p className={styles.socialEmptyText}>{zh ? "暂未添加社交媒体" : "No social links yet"}</p>
            ) : null}

            {isOwner && addingSocial ? (
              <form
                className={styles.socialForm}
                onSubmit={(event) => {
                  event.preventDefault();
                  addSocial();
                }}
              >
                <div className={styles.socialPlatforms} role="radiogroup" aria-label={zh ? "选择平台" : "Platform"}>
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <button
                      key={platform.id}
                      type="button"
                      role="radio"
                      aria-checked={socialPlatform === platform.id}
                      className={styles.socialPlatformBtn}
                      data-active={socialPlatform === platform.id || undefined}
                      onClick={() => setSocialPlatform(platform.id)}
                    >
                      {zh ? platform.zh : platform.en}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  className={styles.socialInput}
                  value={socialValue}
                  onChange={(event) => setSocialValue(event.target.value)}
                  placeholder={SOCIAL_PLATFORMS.find((p) => p.id === socialPlatform)?.placeholder}
                  autoFocus
                />
                <div className={styles.socialFormActions}>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setAddingSocial(false);
                      setSocialValue("");
                    }}
                  >
                    {zh ? "取消" : "Cancel"}
                  </Button>
                  <Button type="submit" variant="primary" size="sm" disabled={!socialValue.trim()}>
                    {zh ? "保存" : "Save"}
                  </Button>
                </div>
              </form>
            ) : null}
          </div>
        </aside>

        <section className={styles.works} aria-label={zh ? "作品" : "Works"}>
          <h2 className={styles.sectionTitle}>
            {isOwner ? (zh ? "我的发布" : "Published") : zh ? "TA 的发布" : "Works"}
            <span className={styles.count}>{items.length}</span>
          </h2>

          <div className={styles.kindRow}>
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
            {isOwner ? (
              <Button
                variant="primary"
                size="sm"
                className={styles.quickPublish}
                onClick={() => navigate("/canvas")}
              >
                <Plus size={14} aria-hidden="true" />
                {zh ? "快捷发布" : "Quick publish"}
              </Button>
            ) : null}
          </div>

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
                    {index === 0 ? (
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

          <h2 className={styles.sectionTitle} style={{ marginTop: "var(--space-10)" }}>
            {isOwner ? (zh ? "我点赞的" : "Liked") : zh ? "TA 点赞的" : "Liked"}
            <span className={styles.count}>{LIKED.length}</span>
          </h2>

          <div className={styles.grid}>
            {LIKED.map((item) => (
              <button key={item.id} type="button" className={styles.card} aria-label={item.title}>
                <span className={styles.cover}>
                  <img src={item.art} alt="" loading="lazy" decoding="async" />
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
        </section>
      </div>

      {editOpen ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={zh ? "编辑资料" : "Edit profile"}
          onClick={() => setEditOpen(false)}
        >
          <form
            className={styles.modalCard}
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              saveEdit();
            }}
          >
            <div className={styles.modalHead}>
              <h2 className={styles.modalTitle}>{zh ? "编辑资料" : "Edit profile"}</h2>
              <button
                type="button"
                className={styles.modalClose}
                aria-label={zh ? "关闭" : "Close"}
                onClick={() => setEditOpen(false)}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className={styles.modalAvatarRow}>
              <div className={styles.modalAvatarPreview}>
                {draftAvatar ? (
                  <img className={styles.avatarCustom} src={draftAvatar} alt={draftName} />
                ) : (
                  <Avatar name={draftName || profileName} size="lg" />
                )}
              </div>
              <div className={styles.modalAvatarActions}>
                <input
                  ref={avatarInput}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => {
                    onAvatarPick(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => avatarInput.current?.click()}
                >
                  <Camera size={14} aria-hidden="true" />
                  {zh ? "更换头像" : "Change avatar"}
                </Button>
                {draftAvatar ? (
                  <button
                    type="button"
                    className={styles.modalTextBtn}
                    onClick={() => setDraftAvatar(undefined)}
                  >
                    {zh ? "恢复默认" : "Reset"}
                  </button>
                ) : null}
              </div>
            </div>

            <label className={styles.modalField}>
              <span className={styles.modalLabel}>{zh ? "昵称" : "Display name"}</span>
              <input
                type="text"
                className={styles.modalInput}
                value={draftName}
                maxLength={24}
                onChange={(event) => setDraftName(event.target.value)}
                required
              />
            </label>

            <label className={styles.modalField}>
              <span className={styles.modalLabel}>{zh ? "用户名" : "Handle"}</span>
              <div className={styles.modalHandleWrap}>
                <span className={styles.modalHandlePrefix}>@</span>
                <input
                  type="text"
                  className={styles.modalHandleInput}
                  value={draftHandle}
                  maxLength={24}
                  onChange={(event) => setDraftHandle(event.target.value)}
                  required
                />
              </div>
            </label>

            <label className={styles.modalField}>
              <span className={styles.modalLabelRow}>
                <span className={styles.modalLabel}>{zh ? "个人简介" : "Bio"}</span>
                <span className={styles.modalCounter}>{draftBio.length}/120</span>
              </span>
              <textarea
                className={styles.modalTextarea}
                value={draftBio}
                maxLength={120}
                rows={3}
                onChange={(event) => setDraftBio(event.target.value)}
                placeholder={zh ? "介绍一下你的创作方向..." : "Tell others about your creative work..."}
              />
            </label>

            <div className={styles.modalFooter}>
              <Button type="button" variant="secondary" size="sm" onClick={() => setEditOpen(false)}>
                {zh ? "取消" : "Cancel"}
              </Button>
              <Button type="submit" variant="primary" size="sm">
                {zh ? "保存修改" : "Save changes"}
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

export default PersonalCenterPage;
