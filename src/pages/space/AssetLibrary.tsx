import { createPortal } from "react-dom";
import { toast } from "@/components/arc/toast/toast";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ChangeEvent, type CSSProperties, type ReactNode } from "react";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import {
  AGE_LABEL,
  AGE_RANGES,
  ALL_CATS,
  ARTISTS,
  ARTIST_SCENES,
  CAT_ICON,
  CAT_LABEL,
  OFFICIAL_CATS,
  SCENE_LABEL,
  STYLE_IDS,
  STYLE_LABEL,
  TAGS,
  VIA_LABEL,
  MEMBERS,
  officialAssetById,
  officialAssets,
  officialCount,
  projectAssets,
  type AgeRange,
  type Artist,
  type ArtistScene,
  type AssetCat,
  type Gender,
  type L10n,
  type Lang,
  type OfficialAsset,
  type OfficialCat,
  type ProjectAsset,
  type ProjectAssetGroup,
  type ProjectAssetSource,
  type StyleId,
} from "./assetLibraryData";
import styles from "./AssetLibrary.module.css";
import { Select } from "@/components/arc/select/select";
import { AssetDetailDialog, type AssetDetailItem } from "./AssetDetailDialog";

type Section = "official" | "favorites" | "project" | "artists";
type LibraryProject = { id: string; name: L10n; hue: number; items: number };

const COPY = {
  zh: {
    sections: { official: "官方资产库", favorites: "我的收藏", project: "项目资产", artists: "艺人库" },
    reuseBadge: "团队复用",
    copyright: "资产版权说明",
    copyrightBody:
      "官方资产库中的素材可在本平台内用于创作与商用；转售、二次分发或用于训练其他模型不在授权范围内。上传的资产由上传者保证拥有合法使用权。",
    styleLabel: "资产风格",
    searchAsset: "描述你想要找的资产",
    imageSearch: "图片搜索",
    imageSearchTip: "图片搜索（原型）：上传一张参考图，按相似度找资产。",
    aiSearch: "AI搜索",
    aiSearchOn: "已开启 AI 搜索：会按语义理解你的描述（原型）。",
    count: (n: number) => `${n} 个资产`,
    results: (n: number) => `${n} 个结果`,
    tagFilter: "标签筛选",
    clearTags: "清除标签",
    loadMore: "加载更多",
    all: "全部",
    favorite: "收藏",
    unfavorite: "取消收藏",
    favAdded: (name: string) => `已收藏「${name}」`,
    favRemoved: (name: string) => `已取消收藏「${name}」`,
    noResult: "没有符合条件的资产",
    noResultDesc: "换个描述，或清除标签再试试。",
    favEmptyTitle: "还没有收藏的资产",
    favEmptyDesc: "在官方资产库或项目资产里点收藏，常用素材随时取用。",
    catLabel: "资产分类",
    from: "跳跃视界",
    projectSearch: "搜索项目名称",
    projectList: "项目",
    noMoreProjects: "暂无更多",
    projectGroups: { public: "公共资产", human: "真人资产", generated: "生成记录" } as Record<ProjectAssetGroup, string>,
    projectGroupsLabel: "资产类型",
    assetSearch: "搜索资产名称",
    memberSearch: "搜索成员",
    sortLabel: "时间排序",
    sortNewest: "最新优先",
    sortOldest: "最早优先",
    materialCount: (n: number) => `${n} 个素材`,
    dayHeading: (date: Date, n: number) => `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 · ${n} 个素材`,
    batch: "批量",
    batchDone: "完成",
    selected: (n: number) => `已选 ${n} 个`,
    selectAll: "全选",
    remove: "移除",
    removed: (n: number) => `已移除 ${n} 个资产`,
    sourceLabel: "来源",
    sources: { all: "全部来源", upload: "本地上传", ai: "AI 生成", official: "官方资产库" } as Record<
      "all" | ProjectAssetSource,
      string
    >,
    upload: "上传资产",
    uploaded: (n: number, project: string) => `已上传 ${n} 个资产到「${project}」`,
    addTag: "新增标签",
    tagPlaceholder: "标签名称",
    tagExists: "这个标签已经有了",
    noProjectAssets: "暂无项目资产",
    noProjectAssetsDesc: "上传资产，或把创作中的生成结果保存进来，项目素材会汇总在这里。",
    noProjects: "还没有项目，先新建一个项目再来管理素材。",
    artistTitle: "艺人库 · 数字形象，合作共创",
    artistDesc: "创作者提交合作意向，获得艺人方授权并签署平台协议，即可在基于艺人数字形象开展AI创作。",
    artistNotice: "艺人库使用须知",
    artistSearch: "搜索艺人",
    apply: "申请合作",
    applyTip: "合作意向已提交（原型）。",
    join: "申请入驻",
    joinTip: "入驻申请已提交（原型）。",
    gender: "性别",
    genders: { all: "性别", male: "男", female: "女" } as Record<"all" | Gender, string>,
    amateur: "素人",
    artistEmpty: "没有符合条件的艺人",
    ageLabel: "年龄段",
    sceneLabel: "适用场景",
    typeLabel: "资产",
  },
  en: {
    sections: { official: "Official library", favorites: "Favorites", project: "Project assets", artists: "Artists" },
    reuseBadge: "Team reuse",
    copyright: "Asset copyright",
    copyrightBody:
      "Official assets can be used for creation and commercial work on this platform. Reselling, redistribution or training other models is not covered. Uploaders are responsible for owning the rights to what they upload.",
    styleLabel: "Asset style",
    searchAsset: "Describe the asset you're looking for",
    imageSearch: "Image search",
    imageSearchTip: "Image search (prototype): upload a reference image to find similar assets.",
    aiSearch: "AI search",
    aiSearchOn: "AI search is on: your description is matched by meaning (prototype).",
    count: (n: number) => `${n} ${n === 1 ? "asset" : "assets"}`,
    results: (n: number) => `${n} ${n === 1 ? "result" : "results"}`,
    tagFilter: "Tags",
    clearTags: "Clear tags",
    loadMore: "Load more",
    all: "All",
    favorite: "Favorite",
    unfavorite: "Remove favorite",
    favAdded: (name: string) => `Favorited “${name}”`,
    favRemoved: (name: string) => `Removed “${name}” from favorites`,
    noResult: "No matching assets",
    noResultDesc: "Try another description, or clear the tags.",
    favEmptyTitle: "No favorites yet",
    favEmptyDesc: "Favorite assets in the official library or project assets to reuse them any time.",
    catLabel: "Asset category",
    from: "Jump",
    projectSearch: "Search projects",
    projectList: "Projects",
    noMoreProjects: "That's all",
    projectGroups: { public: "Public", human: "Live-action", generated: "Generated" } as Record<ProjectAssetGroup, string>,
    projectGroupsLabel: "Asset type",
    assetSearch: "Search assets",
    memberSearch: "Search members",
    sortLabel: "Sort by time",
    sortNewest: "Newest first",
    sortOldest: "Oldest first",
    materialCount: (n: number) => `${n} ${n === 1 ? "item" : "items"}`,
    dayHeading: (date: Date, n: number) =>
      `${date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })} · ${n} ${n === 1 ? "item" : "items"}`,
    batch: "Select",
    batchDone: "Done",
    selected: (n: number) => `${n} selected`,
    selectAll: "Select all",
    remove: "Remove",
    removed: (n: number) => `Removed ${n} ${n === 1 ? "asset" : "assets"}`,
    sourceLabel: "Source",
    sources: { all: "All sources", upload: "Uploaded", ai: "AI generated", official: "Official library" } as Record<
      "all" | ProjectAssetSource,
      string
    >,
    upload: "Upload assets",
    uploaded: (n: number, project: string) => `Uploaded ${n} ${n === 1 ? "asset" : "assets"} to “${project}”`,
    addTag: "New tag",
    tagPlaceholder: "Tag name",
    tagExists: "That tag already exists",
    noProjectAssets: "No project assets yet",
    noProjectAssetsDesc: "Upload assets or save generated results here to collect the project's materials.",
    noProjects: "No projects yet. Create a project first, then manage its assets here.",
    artistTitle: "Artists · digital likenesses, co-created",
    artistDesc:
      "Send a collaboration request, get the artist's approval and sign the platform agreement to create with their digital likeness.",
    artistNotice: "Artist library terms",
    artistSearch: "Search artists",
    apply: "Request collaboration",
    applyTip: "Collaboration request sent (prototype).",
    join: "Apply to join",
    joinTip: "Application sent (prototype).",
    gender: "Gender",
    genders: { all: "Gender", male: "Male", female: "Female" } as Record<"all" | Gender, string>,
    amateur: "Amateur",
    artistEmpty: "No matching artists",
    ageLabel: "Age range",
    sceneLabel: "Use case",
    typeLabel: "Assets",
  },
};

type CopyShape = (typeof COPY)["zh"];

/* ---------- favourites (persisted) ---------- */

const FAV_KEY = "uiarc-asset-favs";
function readFavs(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}
let favState = readFavs();
const favListeners = new Set<() => void>();
function toggleFav(id: string) {
  favState = favState.includes(id) ? favState.filter((item) => item !== id) : [...favState, id];
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(favState));
  } catch {
    /* ignore */
  }
  favListeners.forEach((listener) => listener());
}
function useFavs(): string[] {
  return useSyncExternalStore(
    (listener) => {
      favListeners.add(listener);
      return () => favListeners.delete(listener);
    },
    () => favState,
    () => favState,
  );
}

/* ---------- small shared pieces ---------- */

function coverStyle(hue: number): CSSProperties {
  return { "--h": hue } as CSSProperties;
}

function SearchBox({
  value,
  onChange,
  placeholder,
  trailing,
  headerSlot,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  trailing?: ReactNode;
  /** undefined: render inline. null / element: render into the page header slot. */
  headerSlot?: HTMLElement | null;
}) {
  const field = (
    <label className={headerSlot === undefined ? styles.search : `${styles.search} ${styles.searchInHeader}`}>
      <UseAnimIcon name="tools-search" size={14} hoverPlay={false} aria-hidden="true" />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
  if (headerSlot !== undefined) return headerSlot ? createPortal(field, headerSlot) : null;
  return (
    <div className={styles.searchWrap}>
      {field}
      {trailing}
    </div>
  );
}

function Chips<T extends string>({
  label,
  value,
  options,
  onChange,
  trailing,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (next: T) => void;
  trailing?: ReactNode;
}) {
  return (
    <div className={styles.chips} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={styles.chip}
          data-active={option.value === value || undefined}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
      {trailing}
    </div>
  );
}

function StyleTabs({
  lang,
  value,
  onChange,
  label,
  trailing,
}: {
  lang: Lang;
  value: StyleId;
  onChange: (id: StyleId) => void;
  label: string;
  trailing?: ReactNode;
}) {
  return (
    <div className={styles.styleRow}>
      <div className={styles.styleTabs}>
        <SegmentedControl
          label={label}
          value={value}
          size="sm"
          onValueChange={(next) => onChange(next as StyleId)}
          options={STYLE_IDS.map((id) => ({ value: id, label: STYLE_LABEL[id][lang] }))}
        />
      </div>
      {trailing}
    </div>
  );
}

function OfficialCard({
  asset,
  lang,
  copy,
  favorite,
  onFavorite,
}: {
  asset: OfficialAsset;
  lang: Lang;
  copy: CopyShape;
  favorite: boolean;
  onFavorite: () => void;
}) {
  const name = asset.name[lang];
  return (
    <li className={styles.card}>
      <div className={styles.cover} style={coverStyle(asset.hue)}>
        <span className={styles.glyph} aria-hidden="true">
          <UseAnimIcon name={CAT_ICON[asset.cat]} size={24} hoverPlay={false} />
        </span>
        <button
          type="button"
          className={styles.heart}
          data-active={favorite || undefined}
          aria-pressed={favorite}
          aria-label={`${favorite ? copy.unfavorite : copy.favorite}: ${name}`}
          onClick={onFavorite}
        >
          <UseAnimIcon name="tools-heart" size={16} hoverPlay={false} aria-hidden="true" />
        </button>
      </div>
      <div className={styles.cardBody}>
        <span className={styles.cardName}>{name}</span>
        <p className={styles.cardMeta}>
          {copy.from} · {STYLE_LABEL[asset.style][lang]}
        </p>
      </div>
    </li>
  );
}

/* ---------- 官方资产库 ---------- */

function OfficialView({
  lang,
  copy,
  favs,
  headerSlot,
}: {
  lang: Lang;
  copy: CopyShape;
  favs: string[];
  headerSlot: HTMLElement | null;
}) {
  const [style, setStyle] = useState<StyleId>("os-real");
  const [cat, setCat] = useState<OfficialCat>("character");
  const [query, setQuery] = useState("");
  const [aiOn, setAiOn] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [tagSel, setTagSel] = useState<string[]>([]);
  const [shown, setShown] = useState(24);

  useEffect(() => setShown(24), [style, cat, query, tagSel]);
  useEffect(() => setTagSel([]), [cat]);

  const items = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return officialAssets(style, cat).filter((asset) => {
      if (needle && !asset.name[lang].toLowerCase().includes(needle)) return false;
      if (tagSel.length > 0 && !tagSel.some((tag) => asset.tags.includes(tag))) return false;
      return true;
    });
  }, [cat, lang, query, style, tagSel]);

  return (
    <div className={styles.view}>
      <StyleTabs
        lang={lang}
        value={style}
        onChange={setStyle}
        label={copy.styleLabel}
        trailing={
          <div className={styles.resultBar}>
            <button
              type="button"
              className={styles.tagButton}
              aria-expanded={tagsOpen}
              data-active={tagSel.length > 0 || undefined}
              onClick={() => setTagsOpen((open) => !open)}
            >
              <UseAnimIcon name="metrics-sliders-horizontal" size={14} hoverPlay={false} aria-hidden="true" />
              {copy.tagFilter}
              {tagSel.length > 0 ? <span className={styles.tagCount}>{tagSel.length}</span> : null}
              <UseAnimIcon name="arrows-chevron-down" size={14} hoverPlay={false} aria-hidden="true" />
            </button>
            <span className={styles.resultCount}>{copy.results(items.length)}</span>
          </div>
        }
      />

      <SearchBox value={query} onChange={setQuery} placeholder={copy.searchAsset} headerSlot={headerSlot} />
      {headerSlot ? createPortal(
          <div className={styles.searchActions}>
            <Button type="button" variant="secondary" size="sm" onClick={() => toast(copy.imageSearchTip)}>
              <UseAnimIcon name="playback-image" size={14} hoverPlay={false} aria-hidden="true" />
              {copy.imageSearch}
            </Button>
            <Button
              type="button"
              variant={aiOn ? "primary" : "secondary"}
              size="sm"
              aria-pressed={aiOn}
              onClick={() => {
                setAiOn((on) => !on);
                if (!aiOn) toast(copy.aiSearchOn);
              }}
            >
              <UseAnimIcon name="tools-sparkles" size={14} hoverPlay={false} aria-hidden="true" />
              {copy.aiSearch}
            </Button>
          </div>
      , headerSlot) : null}

      <div className={styles.catCards} role="group" aria-label={copy.catLabel}>
        {OFFICIAL_CATS.map((value) => (
          <button
            key={value}
            type="button"
            className={styles.catCard}
            data-active={value === cat || undefined}
            aria-pressed={value === cat}
            onClick={() => setCat(value)}
          >
            <span className={styles.catIcon} aria-hidden="true">
              <UseAnimIcon name={CAT_ICON[value]} size={18} hoverPlay={false} />
            </span>
            <span className={styles.catText}>
              <b>{CAT_LABEL[value][lang]}</b>
              <small>{copy.count(officialCount(style, value))}</small>
            </span>
          </button>
        ))}
      </div>

      {tagsOpen ? (
        <div className={styles.tagPanel} role="group" aria-label={copy.tagFilter}>
          {TAGS[cat].map((tag) => {
            const active = tagSel.includes(tag.zh);
            return (
              <button
                key={tag.zh}
                type="button"
                className={styles.chip}
                data-active={active || undefined}
                aria-pressed={active}
                onClick={() => setTagSel((prev) => (active ? prev.filter((item) => item !== tag.zh) : [...prev, tag.zh]))}
              >
                {tag[lang]}
              </button>
            );
          })}
          {tagSel.length > 0 ? (
            <button type="button" className={styles.linkButton} onClick={() => setTagSel([])}>
              {copy.clearTags}
            </button>
          ) : null}
        </div>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          title={copy.noResult}
          description={copy.noResultDesc}
          icon={<UseAnimIcon name="tools-search" size={28} hoverPlay aria-hidden="true" />}
        />
      ) : (
        <>
          <ul className={styles.grid}>
            {items.slice(0, shown).map((asset) => (
              <OfficialCard
                key={asset.id}
                asset={asset}
                lang={lang}
                copy={copy}
                favorite={favs.includes(asset.id)}
                onFavorite={() => {
                  const was = favs.includes(asset.id);
                  toggleFav(asset.id);
                  toast.success(was ? copy.favRemoved(asset.name[lang]) : copy.favAdded(asset.name[lang]));
                }}
              />
            ))}
          </ul>
          {items.length > shown ? (
            <div className={styles.more}>
              <Button type="button" variant="secondary" size="sm" onClick={() => setShown((n) => n + 24)}>
                {copy.loadMore}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

/* ---------- 我的收藏 ---------- */

function FavoritesView({
  lang,
  copy,
  favs,
  headerSlot,
}: {
  lang: Lang;
  copy: CopyShape;
  favs: string[];
  headerSlot: HTMLElement | null;
}) {
  const [style, setStyle] = useState<StyleId>("os-real");
  const [cat, setCat] = useState<"all" | AssetCat>("all");
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return favs
      .map((id) => officialAssetById(id))
      .filter((asset): asset is OfficialAsset => Boolean(asset))
      .filter((asset) => asset.style === style)
      .filter((asset) => cat === "all" || asset.cat === cat)
      .filter((asset) => !needle || asset.name[lang].toLowerCase().includes(needle));
  }, [cat, favs, lang, query, style]);

  return (
    <div className={styles.view}>
      <StyleTabs lang={lang} value={style} onChange={setStyle} label={copy.styleLabel} />
      <SearchBox value={query} onChange={setQuery} placeholder={copy.searchAsset} headerSlot={headerSlot} />
      <Chips
        label={copy.catLabel}
        value={cat}
        onChange={setCat}
        options={[{ value: "all" as const, label: copy.all }, ...ALL_CATS.map((value) => ({ value, label: CAT_LABEL[value][lang] }))]}
      />
      {items.length === 0 ? (
        <EmptyState
          title={favs.length === 0 ? copy.favEmptyTitle : copy.noResult}
          description={favs.length === 0 ? copy.favEmptyDesc : copy.noResultDesc}
          icon={<UseAnimIcon name="tools-heart" size={28} hoverPlay aria-hidden="true" />}
        />
      ) : (
        <ul className={styles.grid}>
          {items.map((asset) => (
            <OfficialCard
              key={asset.id}
              asset={asset}
              lang={lang}
              copy={copy}
              favorite
              onFavorite={() => {
                toggleFav(asset.id);
                toast.success(copy.favRemoved(asset.name[lang]));
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- 项目资产 ---------- */

function ProjectView({
  lang,
  copy,
  projects,
}: {
  lang: Lang;
  copy: CopyShape;
  projects: LibraryProject[];
}) {
  const [projectId, setProjectId] = useState<string | null>(projects[0]?.id ?? null);
  const [projectQuery, setProjectQuery] = useState("");
  const [group, setGroup] = useState<ProjectAssetGroup>("public");
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<"newest" | "oldest">("newest");
  const [source, setSource] = useState<"all" | ProjectAssetSource>("all");
  const [cat, setCat] = useState<string>("all");
  const [customCats, setCustomCats] = useState<string[]>([]);
  const [addingTag, setAddingTag] = useState(false);
  const [tagDraft, setTagDraft] = useState("");
  const [batch, setBatch] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [uploads, setUploads] = useState<Record<string, ProjectAsset[]>>({});
  const [detailAsset, setDetailAsset] = useState<AssetDetailItem | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const openDetail = (asset: ProjectAsset) => {
    const isVideo = asset.group === "generated" || asset.cat === "scene";
    const ext = isVideo ? "MP4" : "PNG";
    const title = asset.group === "generated" ? VIA_LABEL[asset.via][lang] : asset.name[lang];
    const safeSlug = asset.id.replace(/[^a-z0-9]/gi, "").toLowerCase();
    const fileName = asset.group === "generated" ? `${safeSlug}-${asset.minute}.${ext.toLowerCase()}` : `${title}.${ext.toLowerCase()}`;
    const d = new Date(Date.now() - asset.dayOffset * 86400_000);
    const pad = (n: number) => String(n).padStart(2, "0");
    const createdAt = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(Math.floor(asset.minute / 60))}:${pad(asset.minute % 60)}:45`;
    setDetailAsset({
      id: asset.id,
      title,
      fileName,
      hue: asset.hue,
      sourceLabel: `${copy.sources[asset.source]} / ${project ? project.name[lang] : ""}`,
      isPublic: asset.group === "public",
      isAi: asset.source === "ai" || asset.group === "generated",
      isVideo,
      resolution: isVideo ? "1080p" : "2048 × 1152",
      aspectRatio: asset.group === "generated" ? "9:16" : "16:9",
      duration: isVideo ? "4s" : undefined,
      fileSize: isVideo ? "879.0KB" : "1.4MB",
      format: ext,
      creator: asset.member[lang],
      createdAt,
    });
  };

  const project = projects.find((item) => item.id === projectId) ?? projects[0] ?? null;

  const assetsOf = (item: LibraryProject): ProjectAsset[] =>
    [...projectAssets(item), ...(uploads[item.id] ?? [])].filter((asset) => !removed.includes(asset.id));

  const visibleProjects = projects.filter((item) =>
    projectQuery.trim() ? item.name[lang].toLowerCase().includes(projectQuery.trim().toLowerCase()) : true,
  );

  const all = project ? assetsOf(project) : [];
  const isPublic = group === "public";
  const isGenerated = group === "generated";
  const items = all.filter((asset) => {
    if (asset.group !== group) return false;
    if (isPublic && source !== "all" && asset.source !== source) return false;
    if (isPublic && cat !== "all" && asset.cat !== cat) return false;
    const needle = query.trim().toLowerCase();
    const haystack = isGenerated ? asset.member[lang] : asset.name[lang];
    if (needle && !haystack.toLowerCase().includes(needle)) return false;
    return true;
  });
  const days = isGenerated
    ? Array.from(new Set(items.map((asset) => asset.dayOffset)))
        .sort((a, b) => (order === "newest" ? a - b : b - a))
        .map((dayOffset) => {
          const date = new Date();
          date.setDate(date.getDate() - dayOffset);
          return {
            dayOffset,
            date,
            list: items
              .filter((asset) => asset.dayOffset === dayOffset)
              .sort((a, b) => (order === "newest" ? b.minute - a.minute : a.minute - b.minute)),
          };
        })
    : [];
  const timeText = (minute: number) =>
    `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;

  const catLabel = (value: string) => (value in CAT_LABEL ? CAT_LABEL[value as AssetCat][lang] : value);
  const selectedVisible = selected.filter((id) => items.some((asset) => asset.id === id));

  function pickProject(id: string) {
    setProjectId(id);
    setBatch(false);
    setSelected([]);
  }

  function onFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!project || files.length === 0) return;
    const stamp = Date.now().toString(36);
    const added: ProjectAsset[] = files.map((file, index) => ({
      id: `${project.id}:upload:${stamp}-${index}`,
      name: { zh: file.name, en: file.name },
      cat: cat === "all" ? "prop" : cat,
      group,
      source: "upload",
      hue: (file.name.length * 47 + index * 31) % 360,
      member: MEMBERS[0],
      via: "canvas",
      dayOffset: 0,
      minute: new Date().getHours() * 60 + new Date().getMinutes(),
    }));
    setUploads((prev) => ({ ...prev, [project.id]: [...(prev[project.id] ?? []), ...added] }));
    toast.success(copy.uploaded(added.length, project.name[lang]));
  }

  function commitTag() {
    const next = tagDraft.trim();
    if (!next) {
      setAddingTag(false);
      return;
    }
    const exists = ALL_CATS.some((value) => CAT_LABEL[value][lang] === next) || customCats.includes(next);
    if (exists) {
      toast.error(copy.tagExists);
      return;
    }
    setCustomCats((prev) => [...prev, next]);
    setCat(next);
    setTagDraft("");
    setAddingTag(false);
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        title={copy.noProjectAssets}
        description={copy.noProjects}
        icon={<UseAnimIcon name="documents-folder" size={28} hoverPlay aria-hidden="true" />}
      />
    );
  }

  return (
    <div className={styles.projectLayout}>
      <aside className={styles.projectSide} aria-label={copy.projectList}>
        <SearchBox value={projectQuery} onChange={setProjectQuery} placeholder={copy.projectSearch} />
        <ul className={styles.projectList}>
          {visibleProjects.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={styles.projectRow}
                data-active={item.id === project?.id || undefined}
                aria-pressed={item.id === project?.id}
                onClick={() => pickProject(item.id)}
              >
                <span className={styles.projectIcon} style={coverStyle(item.hue)} aria-hidden="true">
                  <UseAnimIcon name="documents-folder" size={16} hoverPlay={false} />
                </span>
                <span className={styles.projectText}>
                  <b>{item.name[lang]}</b>
                  <small>
                    {isGenerated
                      ? copy.materialCount(assetsOf(item).filter((asset) => asset.group === "generated").length)
                      : copy.count(assetsOf(item).filter((asset) => asset.group === group).length)}
                  </small>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className={styles.sideEnd}>{copy.noMoreProjects}</p>
      </aside>

      <section className={styles.projectMain}>
        <div className={styles.projectBar}>
          <SegmentedControl
            label={copy.projectGroupsLabel}
            value={group}
            size="sm"
            onValueChange={(next) => {
              setGroup(next as ProjectAssetGroup);
              setQuery("");
              setBatch(false);
              setSelected([]);
            }}
            options={(["public", "human", "generated"] as ProjectAssetGroup[]).map((value) => ({
              value,
              label: copy.projectGroups[value],
            }))}
          />
          <div className={styles.projectTools}>
            <label className={styles.search}>
              <UseAnimIcon name="tools-search" size={14} hoverPlay={false} aria-hidden="true" />
              <input
                type="search"
                value={query}
                placeholder={isGenerated ? copy.memberSearch : copy.assetSearch}
                aria-label={isGenerated ? copy.memberSearch : copy.assetSearch}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={all.length === 0}
              aria-pressed={batch}
              onClick={() => {
                setBatch((on) => !on);
                setSelected([]);
              }}
            >
              {batch ? copy.batchDone : copy.batch}
            </Button>
            {isGenerated ? (
              <Select
                className={styles.select}
                aria-label={copy.sortLabel}
                value={order}
                onValueChange={(next) => setOrder(next)}
                options={[
                  { value: "newest", label: copy.sortNewest },
                  { value: "oldest", label: copy.sortOldest },
                ]}
              />
            ) : null}
            {isPublic ? (
              <Select
                className={styles.select}
                aria-label={copy.sourceLabel}
                value={source}
                onValueChange={(next) => setSource(next)}
                options={(["all", "upload", "ai", "official"] as const).map((value) => ({ value, label: copy.sources[value] }))}
              />
            ) : null}
            {!isGenerated ? (
              <Button type="button" variant="primary" size="sm" onClick={() => fileRef.current?.click()}>
                <UseAnimIcon name="indicators-plus" size={14} hoverPlay={false} aria-hidden="true" />
                {copy.upload}
              </Button>
            ) : null}
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/*,video/*,audio/*"
              className={styles.hiddenInput}
              aria-hidden="true"
              tabIndex={-1}
              onChange={onFiles}
            />
          </div>
        </div>

        {isPublic ? (
          <Chips
            label={copy.catLabel}
            value={cat}
            onChange={setCat}
            options={[
              { value: "all", label: copy.all },
              ...ALL_CATS.map((value) => ({ value: value as string, label: CAT_LABEL[value][lang] })),
              ...customCats.map((value) => ({ value, label: value })),
            ]}
            trailing={
              addingTag ? (
                <input
                  className={styles.tagInput}
                  autoFocus
                  value={tagDraft}
                  placeholder={copy.tagPlaceholder}
                  aria-label={copy.tagPlaceholder}
                  maxLength={12}
                  onChange={(event) => setTagDraft(event.target.value)}
                  onBlur={commitTag}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      commitTag();
                    }
                    if (event.key === "Escape") {
                      setTagDraft("");
                      setAddingTag(false);
                    }
                  }}
                />
              ) : (
                <button type="button" className={styles.addTag} onClick={() => setAddingTag(true)}>
                  <UseAnimIcon name="indicators-plus" size={14} hoverPlay={false} aria-hidden="true" />
                  {copy.addTag}
                </button>
              )
            }
          />
        ) : null}

        {batch ? (
          <div className={styles.batchBar} role="toolbar" aria-label={copy.batch}>
            <span>{copy.selected(selectedVisible.length)}</span>
            <button type="button" className={styles.linkButton} onClick={() => setSelected(items.map((asset) => asset.id))}>
              {copy.selectAll}
            </button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={selectedVisible.length === 0}
              onClick={() => {
                setRemoved((prev) => [...prev, ...selectedVisible]);
                toast.success(copy.removed(selectedVisible.length));
                setSelected([]);
                setBatch(false);
              }}
            >
              <UseAnimIcon name="documents-trash" size={14} hoverPlay={false} aria-hidden="true" />
              {copy.remove}
            </Button>
          </div>
        ) : null}

        {items.length === 0 ? (
          <EmptyState
            title={copy.noProjectAssets}
            description={copy.noProjectAssetsDesc}
            icon={<UseAnimIcon name="playback-image" size={28} hoverPlay aria-hidden="true" />}
          />
        ) : isGenerated ? (
          <div className={styles.timeline}>
            {days.map((day) => (
              <section key={day.dayOffset} className={styles.dayGroup}>
                <h3 className={styles.dayHeading}>
                  <span className={styles.dayDot} aria-hidden="true" />
                  {copy.dayHeading(day.date, day.list.length)}
                </h3>
                <ul className={styles.grid} data-compact>
                  {day.list.map((asset) => {
                    const isSelected = selected.includes(asset.id);
                    return (
                      <li
                        key={asset.id}
                        className={styles.card}
                        data-selected={isSelected || undefined}
                        onClick={() => {
                          if (!batch) openDetail(asset);
                        }}
                        style={batch ? undefined : { cursor: "pointer" }}
                      >
                        <div className={styles.cover} style={coverStyle(asset.hue)}>
                          <span className={styles.glyph} aria-hidden="true">
                            <UseAnimIcon
                              name={asset.cat in CAT_ICON ? CAT_ICON[asset.cat as AssetCat] : "playback-image"}
                              size={24}
                              hoverPlay={false}
                            />
                          </span>
                          {batch ? (
                            <label className={styles.check}>
                              <input
                                type="checkbox"
                                checked={isSelected}
                                aria-label={VIA_LABEL[asset.via][lang]}
                                onChange={() =>
                                  setSelected((prev) => (isSelected ? prev.filter((id) => id !== asset.id) : [...prev, asset.id]))
                                }
                              />
                              <span aria-hidden="true" />
                            </label>
                          ) : null}
                        </div>
                        <div className={styles.cardBody}>
                          <span className={styles.cardName}>{VIA_LABEL[asset.via][lang]}</span>
                          <p className={styles.memberLine}>
                            <span className={styles.memberAvatar} aria-hidden="true">
                              {asset.member[lang].slice(0, 1)}
                            </span>
                            <span>{asset.member[lang]}</span>
                            <time>{timeText(asset.minute)}</time>
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
            <p className={styles.sideEnd}>{copy.noMoreProjects}</p>
          </div>
        ) : (
          <ul className={styles.grid} data-compact>
            {items.map((asset) => {
              const isSelected = selected.includes(asset.id);
              return (
                <li
                  key={asset.id}
                  className={styles.card}
                  data-selected={isSelected || undefined}
                  onClick={() => {
                    if (!batch) openDetail(asset);
                  }}
                  style={batch ? undefined : { cursor: "pointer" }}
                >
                  <div className={styles.cover} style={coverStyle(asset.hue)}>
                    <span className={styles.glyph} aria-hidden="true">
                      <UseAnimIcon
                        name={asset.cat in CAT_ICON ? CAT_ICON[asset.cat as AssetCat] : "playback-image"}
                        size={24}
                        hoverPlay={false}
                      />
                    </span>
                    {batch ? (
                      <label className={styles.check}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          aria-label={asset.name[lang]}
                          onChange={() =>
                            setSelected((prev) => (isSelected ? prev.filter((id) => id !== asset.id) : [...prev, asset.id]))
                          }
                        />
                        <span aria-hidden="true" />
                      </label>
                    ) : null}
                  </div>
                  <div className={styles.cardBody}>
                    <span className={styles.cardName}>{asset.name[lang]}</span>
                    <p className={styles.cardMeta}>
                      {copy.sources[asset.source]} · {catLabel(asset.cat)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <AssetDetailDialog asset={detailAsset} lang={lang} onClose={() => setDetailAsset(null)} />
    </div>
  );
}

/* ---------- 艺人库 ---------- */

function ArtistCard({ artist, lang, copy, onApply }: { artist: Artist; lang: Lang; copy: CopyShape; onApply: () => void }) {
  const name = artist.name[lang];
  return (
    <li className={styles.card}>
      <button type="button" className={styles.artistCover} style={coverStyle(artist.hue)} onClick={onApply} aria-label={`${copy.apply}: ${name}`}>
        <span className={styles.artistAvatar} aria-hidden="true">
          {name.slice(0, 1)}
        </span>
      </button>
      <div className={styles.cardBody}>
        <span className={styles.cardName}>{name}</span>
        <p className={styles.cardMeta}>
          {copy.amateur} · {AGE_LABEL[artist.age][lang]}
        </p>
      </div>
    </li>
  );
}

function ArtistView({ lang, copy }: { lang: Lang; copy: CopyShape }) {
  const [age, setAge] = useState<"all" | AgeRange>("all");
  const [scene, setScene] = useState<"all" | ArtistScene>("all");
  const [gender, setGender] = useState<"all" | Gender>("all");
  const [query, setQuery] = useState("");

  const items = ARTISTS.filter((artist) => {
    if (age !== "all" && artist.age !== age) return false;
    if (scene !== "all" && !artist.scenes.includes(scene)) return false;
    if (gender !== "all" && artist.gender !== gender) return false;
    const needle = query.trim().toLowerCase();
    return !needle || artist.name[lang].toLowerCase().includes(needle);
  });

  return (
    <div className={styles.view}>
      <div className={styles.banner}>
        <div>
          <h2>{copy.artistTitle}</h2>
          <p>{copy.artistDesc}</p>
        </div>
      </div>

      <Chips
        label={copy.ageLabel}
        value={age}
        onChange={setAge}
        options={[{ value: "all" as const, label: copy.all }, ...AGE_RANGES.map((value) => ({ value, label: AGE_LABEL[value][lang] }))]}
      />

      <div className={styles.artistBar}>
        <Chips
          label={copy.sceneLabel}
          value={scene}
          onChange={setScene}
          options={[
            { value: "all" as const, label: copy.all },
            ...ARTIST_SCENES.map((value) => ({ value, label: SCENE_LABEL[value][lang] })),
          ]}
        />
        <div className={styles.projectTools}>
          <label className={styles.search}>
            <UseAnimIcon name="tools-search" size={14} hoverPlay={false} aria-hidden="true" />
            <input
              type="search"
              value={query}
              placeholder={copy.artistSearch}
              aria-label={copy.artistSearch}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <Select
            className={styles.select}
            aria-label={copy.gender}
            value={gender}
            onValueChange={(next) => setGender(next)}
            options={(["all", "male", "female"] as const).map((value) => ({ value, label: copy.genders[value] }))}
          />
          <Button type="button" variant="secondary" size="sm" onClick={() => toast.success(copy.applyTip)}>
            {copy.apply}
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={() => toast.success(copy.joinTip)}>
            {copy.join}
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title={copy.artistEmpty}
          description={copy.noResultDesc}
          icon={<UseAnimIcon name="identity-users" size={28} hoverPlay aria-hidden="true" />}
        />
      ) : (
        <ul className={styles.grid} data-artists>
          {items.map((artist) => (
            <ArtistCard key={artist.id} artist={artist} lang={lang} copy={copy} onApply={() => toast.success(copy.applyTip)} />
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- shell ---------- */

/**
 * 素材库: 官方资产库 / 我的收藏 / 项目资产 / 艺人库. Information structure follows the
 * product's asset library; visuals use this prototype's own components.
 */
export function AssetLibrary({
  lang,
  projects,
  headerSlot,
  availableSections,
  initialSection,
}: {
  lang: Lang;
  projects: LibraryProject[];
  headerSlot: HTMLElement | null;
  /** Which library sections appear in the inner tabs (defaults to all four). */
  availableSections?: Section[];
  initialSection?: Section;
}) {
  const copy = COPY[lang];
  const sections = useMemo<Section[]>(
    () => availableSections ?? ["project", "official", "favorites", "artists"],
    [availableSections],
  );
  const [section, setSection] = useState<Section>(() => {
    const start = initialSection ?? sections[0] ?? "project";
    return sections.includes(start) ? start : (sections[0] ?? "project");
  });
  const [noteOpen, setNoteOpen] = useState(false);
  const favs = useFavs();

  useEffect(() => {
    const next = initialSection ?? sections[0] ?? "project";
    setSection(sections.includes(next) ? next : (sections[0] ?? "project"));
  }, [initialSection, sections]);

  const showSectionTabs = sections.length > 1;

  return (
    <section className={styles.library} aria-label={copy.typeLabel}>
      <div className={styles.topRow}>
        {showSectionTabs ? (
          <div className={styles.sectionTabs}>
            <SegmentedControl
              label={copy.typeLabel}
              value={section}
              onValueChange={(next) => setSection(next as Section)}
              options={sections.map((value) => ({
                value,
                label: copy.sections[value],
                accessory:
                  value === "favorites" && favs.length > 0 ? (
                    <span className={styles.count}>{favs.length}</span>
                  ) : undefined,
              }))}
            />
          </div>
        ) : (
          <span className={styles.sectionTabs} aria-hidden="true" />
        )}
        <button
          type="button"
          className={styles.noteButton}
          aria-expanded={noteOpen}
          onClick={() => setNoteOpen((open) => !open)}
        >
          {section === "artists" ? copy.artistNotice : copy.copyright}
        </button>
      </div>

      {noteOpen ? (
        <p className={styles.note}>{copy.copyrightBody}</p>
      ) : null}
      <div role="tabpanel" aria-label={copy.sections[section]}>
        {section === "official" ? <OfficialView lang={lang} copy={copy} favs={favs} headerSlot={headerSlot} /> : null}
        {section === "favorites" ? <FavoritesView lang={lang} copy={copy} favs={favs} headerSlot={headerSlot} /> : null}
        {section === "project" ? <ProjectView lang={lang} copy={copy} projects={projects} /> : null}
        {section === "artists" ? <ArtistView lang={lang} copy={copy} /> : null}
      </div>
    </section>
  );
}
