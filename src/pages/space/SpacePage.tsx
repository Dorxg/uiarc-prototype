import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { toast } from "@/components/arc/toast/toast";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Folder } from "@/components/ui/folder-component";
import { useLocale } from "@/i18n/LocaleProvider";
import { MEMBERS, TEAM } from "@/pages/team/teamData";
import { TEAM_EN } from "@/pages/team/teamEn";
import { PERSONAL_KEY, TEAM_KEY, usePersistedState } from "./spaceProjectStore";
import { useTeamIdentity } from "@/pages/team/teamStore";
import { seedTeamSpaceProjects } from "./teamSpace";
import {
  FILE_KIND_ICON,
  FOLDER_COLORS,
  folderTint,
  KIND_HUE,
  KIND_ICON,
  PROJECTS_SEED,
  SPACE,
  type FileKind,
  type SpaceKind,
  type SpaceProject,
  type SpaceStatus,
} from "./spaceData";
import { allProjectFiles, useExtraFiles } from "./spaceFileStore";
import { TransferProjectDialog } from "./TransferProjectDialog";
import { AssetLibrary } from "./AssetLibrary";
import styles from "./SpacePage.module.css";

type TabValue = "all" | "mine" | "joined" | "assets" | "official" | "trash";
type ViewMode = "grid" | "list";

// A project is a folder. What it contains (film, canvas, short, redraw, script) is shown on the card.
const PROJECT_ICON = "documents-folder";
/** File-type shortcuts nested under「新建」; order matches the create split control. */
const NEW_KINDS: SpaceKind[] = ["film", "canvas", "short", "redraw", "script"];

const VIEW_KEY = "uiarc-space-view";

const PERSONAL_PROJECT_LIMIT = 5;

const ZH = {
  title: "项目资源",
  plan: "个人版",
  teamPlan: "团队版",
  identityLabel: "空间身份",
  sectionLabel: "资源类型",
  sections: { projects: "项目", assets: "素材库", official: "资产库" },
  personalSpace: "个人空间",
  switched: (name: string) => `已切换到「${name}」`,
  projects: (n: number) => `${n} 个项目`,
  storage: "存储",
  points: "积分",
  newProject: "新建项目",
  newCreate: "新建",
  newCreateGroup: "新建项目或文件类型",
  untitled: "未命名项目",
  created: (name: string) => `已创建「${name}」，已放到最前面`,
  tabs: { all: "最新项目", mine: "我创建的", joined: "我参与的", assets: "素材库", official: "资产库", trash: "回收站" },
  teamManage: "团队管理",
  invite: "邀请成员",
  tabsLabel: "空间分类",
  resume: "继续创作",
  resumeAction: "继续",
  search: "搜索项目名称",
  allKinds: "全部文件",
  kindFilter: "包含的文件类型",
  fileKinds: { episode: "剧集", canvas: "画布", short: "短视频", script: "剧本" } as Record<FileKind, string>,
  noFiles: "还没有文件",
  fileCount: (n: number) => `${n} 个文件`,
  count: (n: number) => `共 ${n} 项`,
  viewLabel: "项目视图",
  views: { grid: "卡片", list: "列表" },
  columns: { project: "项目", status: "状态", people: "成员", when: "最近编辑", trashWhen: "剩余时间", actions: "操作" },
  kinds: { film: "影视", short: "短视频", redraw: "转绘", canvas: "画布", script: "剧本" },
  status: { draft: "草稿", generating: "生成中", done: "已完成" },
  ago: (min: number) => {
    if (min < 1) return "刚刚";
    if (min < 60) return `${min} 分钟前`;
    if (min < 60 * 24) return `${Math.floor(min / 60)} 小时前`;
    const days = Math.floor(min / 60 / 24);
    if (days < 30) return `${days} 天前`;
    if (days < 365) {
      const months = Math.max(1, Math.floor(days / 30));
      return `${months} 个月前`;
    }
    const at = new Date(Date.now() - min * 60_000);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
  },
  owner: { me: "我", from: (name: string) => `来自 ${name}` },
  creditBadges: {
    独立额度: "独立额度",
    团队共享积分: "团队共享",
  },
  creditRemain: (n: string) => `剩余额度 ${n}`,
  menu: {
    open: "打开",
    invite: "邀请成员",
    details: "详情",
    rename: "重命名",
    cover: "修改封面",
    folderColor: "文件夹颜色",
    folderColorDefault: "默认",
    duplicate: "创建副本",
    transfer: "移交项目",
    transferTo: "移交给团队…",
    transferBack: "返回",
    noTransferTarget: "暂无其他团队可移交",
    trash: "移到回收站",
    restore: "恢复",
    purge: "彻底删除",
    more: (name: string) => `${name} 更多操作`,
  },
  copySuffix: "（副本）",
  tip: {
    open: (name: string) => `进入「${name}」（原型）`,
    renamed: (from: string, to: string) => `已将「${from}」重命名为「${to}」`,
    renameEmpty: "项目名称不能为空",
    renameTooLong: "项目名称不超过 40 个字",
    renameLabel: "项目名称",
    covered: (name: string) => `已更新「${name}」的封面`,
    coverFail: "请选择一张图片作为封面",
    duplicated: (name: string) => `已创建「${name}」的副本`,
    transferred: (name: string, to: string) => `已将「${name}」移交给团队「${to}」`,
    transferUndone: (name: string) => `已撤销「${name}」的移交`,
    undo: "撤销",
    trashed: (name: string) => `「${name}」已移到回收站`,
    restored: (name: string) => `已恢复「${name}」`,
    purged: (name: string) => `已彻底删除「${name}」`,
    emptied: "回收站已清空",
    idCopied: "项目 ID 已复制",
    inviteCopied: (name: string) => `已复制「${name}」的邀请链接，发给对方即可加入`,
    inviteFail: "复制失败，请重试",
  },
  details: {
    title: "详情",
    name: "名称",
    id: "项目 ID",
    created: "创建时间",
    admin: "项目管理员",
    copyId: "复制项目 ID",
    close: "关闭",
    ok: "知道了",
  },
  trashNote: (days: number) => `回收站里的项目会在 ${days} 天后永久删除。`,
  trashLeft: (n: number) => `还剩 ${n} 天`,
  emptyTrash: "清空回收站",
  deleteConfirm: {
    trashTitle: "移到回收站？",
    trashDesc: (name: string) => `确定将「${name}」移到回收站吗？30 天内可恢复，之后将被永久删除。`,
    purgeTitle: "彻底删除？",
    purgeDesc: (name: string) => `确定要彻底删除「${name}」吗？删除后无法恢复。`,
    emptyTitle: "清空回收站？",
    emptyDesc: (n: number) => `回收站里的 ${n} 个项目将被彻底删除，无法恢复。`,
    typeLabel: (name: string) => `请输入项目名称「${name}」确认`,
    typeEmptyLabel: "请输入「回收站」确认",
    cancel: "取消",
    trashAction: "移到回收站",
    purgeAction: "彻底删除",
    emptyAction: "清空回收站",
  },
  empty: {
    title: "还没有项目",
    desc: "新建一个项目，开始你的第一次创作。",
    noMatchTitle: "没有符合条件的项目",
    noMatchDesc: "换个关键词，或清除筛选再试试。",
    clear: "清除筛选",
    trashTitle: "回收站是空的",
    trashDesc: "删除的项目会先放在这里，30 天内都能恢复。",
    sharedTitle: "还没有参与中的项目",
    sharedDesc: "被邀请协作后，项目会出现在这里。",
    mineTitle: "还没有我创建的项目",
    mineDesc: "新建一个项目，开始你的第一次创作。",
  },
};

const EN: typeof ZH = {
  title: "Project assets",
  sectionLabel: "Resource type",
  sections: { projects: "Projects", assets: "Assets", official: "Library" },
  plan: "Personal",
  teamPlan: "Team",
  identityLabel: "Space identity",
  personalSpace: "Personal",
  switched: (name) => `Switched to “${name}”`,
  projects: (n) => `${n} ${n === 1 ? "project" : "projects"}`,
  storage: "Storage",
  points: "Points",
  newProject: "New project",
  newCreate: "New",
  newCreateGroup: "New project or file type",
  untitled: "Untitled project",
  created: (name) => `Created “${name}” and moved it to the top`,
  tabs: { all: "Latest", mine: "Created by me", joined: "Joined", assets: "Asset library", official: "Library", trash: "Recycle bin" },
  teamManage: "Team management",
  invite: "Invite members",
  tabsLabel: "Space categories",
  resume: "Pick up where you left off",
  resumeAction: "Continue",
  search: "Search projects",
  allKinds: "All files",
  kindFilter: "Contains file type",
  fileKinds: { episode: "Episodes", canvas: "Canvas", short: "Shorts", script: "Script" } as Record<FileKind, string>,
  noFiles: "No files yet",
  fileCount: (n) => (n === 1 ? "1 file" : `${n} files`),
  count: (n) => `${n} ${n === 1 ? "item" : "items"}`,
  viewLabel: "Project view",
  views: { grid: "Cards", list: "List" },
  columns: { project: "Project", status: "Status", people: "People", when: "Last edited", trashWhen: "Time left", actions: "Actions" },
  kinds: { film: "Drama", short: "Shorts", redraw: "Restyle", canvas: "Canvas", script: "Script" },
  status: { draft: "Draft", generating: "Generating", done: "Done" },
  ago: (min) => {
    if (min < 1) return "Just now";
    if (min < 60) return `${min} min ago`;
    if (min < 60 * 24) return `${Math.floor(min / 60)} h ago`;
    const days = Math.floor(min / 60 / 24);
    if (days < 30) return `${days} ${days === 1 ? "day" : "days"} ago`;
    if (days < 365) {
      const months = Math.max(1, Math.floor(days / 30));
      return `${months} ${months === 1 ? "month" : "months"} ago`;
    }
    const at = new Date(Date.now() - min * 60_000);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
  },
  owner: { me: "Me", from: (name) => `From ${name}` },
  creditBadges: {
    独立额度: "Dedicated",
    团队共享积分: "Team shared",
  },
  creditRemain: (n) => `${n} credits left`,
  menu: {
    open: "Open",
    invite: "Invite members",
    details: "Details",
    rename: "Rename",
    cover: "Change cover",
    folderColor: "Folder color",
    folderColorDefault: "Default",
    duplicate: "Duplicate",
    transfer: "Transfer project",
    transferTo: "Transfer to team…",
    transferBack: "Back",
    noTransferTarget: "No other teams to transfer to",
    trash: "Move to trash",
    restore: "Restore",
    purge: "Delete forever",
    more: (name) => `More actions for ${name}`,
  },
  copySuffix: " (copy)",
  tip: {
    open: (name) => `Opening “${name}” (prototype)`,
    renamed: (from, to) => `Renamed “${from}” to “${to}”`,
    renameEmpty: "Project name can't be empty",
    renameTooLong: "Project name can be up to 40 characters",
    renameLabel: "Project name",
    covered: (name) => `Updated cover for “${name}”`,
    coverFail: "Pick an image for the cover",
    duplicated: (name) => `Duplicated “${name}”`,
    transferred: (name, to) => `Transferred “${name}” to team “${to}”`,
    transferUndone: (name) => `Undid the transfer of “${name}”`,
    undo: "Undo",
    trashed: (name) => `“${name}” moved to trash`,
    restored: (name) => `Restored “${name}”`,
    purged: (name) => `Permanently deleted “${name}”`,
    emptied: "Trash emptied",
    idCopied: "Project ID copied",
    inviteCopied: (name) => `Invite link for “${name}” copied. Share it to add people.`,
    inviteFail: "Couldn't copy the link. Try again.",
  },
  details: {
    title: "Details",
    name: "Name",
    id: "Project ID",
    created: "Created",
    admin: "Project admin",
    copyId: "Copy project ID",
    close: "Close",
    ok: "Got it",
  },
  trashNote: (days) => `Projects in the trash are permanently deleted after ${days} days.`,
  trashLeft: (n) => `${n} ${n === 1 ? "day" : "days"} left`,
  emptyTrash: "Empty trash",
  deleteConfirm: {
    trashTitle: "Move to trash?",
    trashDesc: (name) => `Move “${name}” to the trash? It can be restored within 30 days, then it's permanently deleted.`,
    purgeTitle: "Delete forever?",
    purgeDesc: (name) => `Permanently delete “${name}”? This can't be undone.`,
    emptyTitle: "Empty trash?",
    emptyDesc: (n) => `All ${n} ${n === 1 ? "project" : "projects"} in the trash will be permanently deleted. This can't be undone.`,
    typeLabel: (name) => `Type the project name “${name}” to confirm`,
    typeEmptyLabel: "Type “Trash” to confirm",
    cancel: "Cancel",
    trashAction: "Move to trash",
    purgeAction: "Delete forever",
    emptyAction: "Empty trash",
  },
  empty: {
    title: "No projects yet",
    desc: "Create a project to start your first piece.",
    noMatchTitle: "No matching projects",
    noMatchDesc: "Try another keyword, or clear the filters.",
    clear: "Clear filters",
    trashTitle: "Trash is empty",
    trashDesc: "Deleted projects stay here for 30 days, so you can restore them.",
    sharedTitle: "No joined projects yet",
    sharedDesc: "Projects you're invited to collaborate on will show up here.",
    mineTitle: "No projects created by you yet",
    mineDesc: "Create a project to start your first piece.",
  },
};

type CopyShape = typeof ZH;

function readView(): ViewMode {
  try {
    return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
}


type MenuAction = "invite" | "details" | "rename" | "cover" | "color" | "duplicate" | "trash" | "restore" | "purge" | "transfer";

/** Stable 32-char hex id for the details sheet (prototype display). */
function projectPublicId(id: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5 ^ 0xdeadbeef;
  for (let i = 0; i < id.length; i++) {
    const code = id.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 0x01000193);
    h2 = Math.imul(h2 ^ code, 0x01000193) ^ (i + 1);
  }
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, "0");
  return `${hex(h1)}${hex(h2)}${hex(h1 ^ h2)}${hex(~h1)}`.slice(0, 32);
}

function projectCreatedAt(id: string, editedMin: number): string {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  const anchor = Date.UTC(2026, 0, 1) + (h % 340) * 86_400_000 + (h % 86_400) * 1000;
  const created = new Date(Math.min(anchor, Date.now() - editedMin * 60_000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${created.getFullYear()}-${pad(created.getMonth() + 1)}-${pad(created.getDate())} ${pad(created.getHours())}:${pad(created.getMinutes())}:${pad(created.getSeconds())}`;
}

type MenuProps = {
  project: SpaceProject;
  name: string;
  copy: CopyShape;
  trashed: boolean;
  /** Other teams the project can be handed over to. */
  targets: TransferTarget[];
  lang: "zh" | "en";
  onOpenChange?: (open: boolean) => void;
  onAction: (action: MenuAction, payload?: string) => void;
};

const TRANSFER_PREFIX = "transfer:";

type TransferTarget = { id: string; label: string };

function ProjectMenu({ project, name, copy, trashed, targets, lang, onOpenChange, onAction }: MenuProps) {
  const item = (action: MenuAction, label: string, icon: string, tone?: "danger", value?: string) => (
    <MenuItem
      key={value ?? action}
      value={value ?? action}
      className={`${styles.menuItem}${tone === "danger" ? ` ${styles.menuDanger}` : ""}`}
      destructive={tone === "danger"}
      onSelect={() => onAction(action, action === "transfer" ? value?.slice(TRANSFER_PREFIX.length) : undefined)}
    >
      <MenuItemIcon className={styles.menuIcon}>
        <UseAnimIcon name={icon} size={16} />
      </MenuItemIcon>
      {label}
    </MenuItem>
  );

  return (
    <div className={styles.menuRoot}>
      <Menu
        onOpenChange={(next) => {
          onOpenChange?.(next);
        }}
      >
        <MenuTrigger className={styles.iconBtn} aria-label={copy.menu.more(name)}>
          <UseAnimIcon name="indicators-more" size={16} hoverPlay={false} aria-hidden="true" />
        </MenuTrigger>
        <MenuContent className={styles.menuPopover} side="bottom" align="end" sideOffset={6} data-project={project.id}>
          {trashed ? (
            <>
              {item("restore", copy.menu.restore, "schedule-rotate-ccw")}
              <MenuSeparator className={styles.menuSep} />
              {item("purge", copy.menu.purge, "documents-trash", "danger")}
            </>
          ) : (
            <>
              {item("invite", copy.menu.invite, "identity-user-plus")}
              <MenuSeparator className={styles.menuSep} />
              {item("rename", copy.menu.rename, "documents-file-pen-line")}
              {item("cover", copy.menu.cover, "playback-image")}
              <MenuSub>
                <MenuSubTrigger className={styles.menuItem}>
                  <MenuItemIcon className={styles.menuIcon}>
                    <span
                      className={styles.colorDot}
                      style={{ background: folderTint(project.folderColor) ?? "var(--accent)" }}
                      aria-hidden="true"
                    />
                  </MenuItemIcon>
                  {copy.menu.folderColor}
                  <span className={styles.menuChevron} aria-hidden="true">
                    <UseAnimIcon name="arrows-chevron-right" size={14} hoverPlay={false} />
                  </span>
                </MenuSubTrigger>
                <MenuSubContent className={styles.menuPopover} sideOffset={8}>
                  <MenuItem
                    value="color:"
                    className={styles.menuItem}
                    data-selected={!project.folderColor || undefined}
                    onSelect={() => onAction("color", "")}
                  >
                    <MenuItemIcon className={styles.menuIcon}>
                      <span className={styles.colorDot} style={{ background: "var(--accent)" }} aria-hidden="true" />
                    </MenuItemIcon>
                    {copy.menu.folderColorDefault}
                    {!project.folderColor ? <span className={styles.colorCheck} aria-hidden="true">✓</span> : null}
                  </MenuItem>
                  {FOLDER_COLORS.map((color) => (
                    <MenuItem
                      key={color.id}
                      value={`color:${color.id}`}
                      className={styles.menuItem}
                      onSelect={() => onAction("color", color.id)}
                    >
                      <MenuItemIcon className={styles.menuIcon}>
                        <span className={styles.colorDot} style={{ background: color.value }} aria-hidden="true" />
                      </MenuItemIcon>
                      {color[lang]}
                      {project.folderColor === color.id ? (
                        <span className={styles.colorCheck} aria-hidden="true">✓</span>
                      ) : null}
                    </MenuItem>
                  ))}
                </MenuSubContent>
              </MenuSub>
              {item("duplicate", copy.menu.duplicate, "code-copy")}
              <MenuSeparator className={styles.menuSep} />
              {item("details", copy.menu.details, "documents-file-text")}
              <MenuSub>
                <MenuSubTrigger className={styles.menuItem}>
                  <MenuItemIcon className={styles.menuIcon}>
                    <UseAnimIcon name="identity-users" size={16} />
                  </MenuItemIcon>
                  {copy.menu.transfer}
                  <span className={styles.menuChevron} aria-hidden="true">
                    <UseAnimIcon name="arrows-chevron-right" size={14} hoverPlay={false} />
                  </span>
                </MenuSubTrigger>
                <MenuSubContent className={styles.menuPopover} sideOffset={8}>
                  <MenuGroup>
                    <MenuGroupLabel className={styles.menuHint}>{copy.menu.transferTo}</MenuGroupLabel>
                    {targets.length === 0 ? (
                      <div className={styles.menuEmpty}>{copy.menu.noTransferTarget}</div>
                    ) : (
                      targets.map((team) =>
                        item("transfer", team.label, "identity-users", undefined, `${TRANSFER_PREFIX}${team.id}`),
                      )
                    )}
                  </MenuGroup>
                </MenuSubContent>
              </MenuSub>
              <MenuSeparator className={styles.menuSep} />
              {item("trash", copy.menu.trash, "documents-trash", "danger")}
            </>
          )}
        </MenuContent>
      </Menu>
    </div>
  );
}

export function SpacePage() {
  const { locale, t: catalog } = useLocale();
  const navigate = useNavigate();
  const zh = locale.startsWith("zh");
  const copy: CopyShape = zh ? ZH : EN;
  const lang = zh ? "zh" : "en";

  const identity = useTeamIdentity();
  const activeTeam = identity.activeTeam;
  const teamMode = activeTeam !== null;
  const [projects, setProjects] = usePersistedState<SpaceProject[]>(PERSONAL_KEY, PROJECTS_SEED);
  // Per-team full project lists; a team without an entry still shows its seed projects.
  const [teamLists, setTeamLists] = usePersistedState<Record<string, SpaceProject[]>>(TEAM_KEY, {});
  const [storedTab, setTab] = useState<TabValue>("all");
  const tab: TabValue = storedTab;
  const [view, setView] = useState<ViewMode>(readView);
  const [query, setQuery] = useState("");
  const [headerSlot, setHeaderSlot] = useState<HTMLElement | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [detailsProject, setDetailsProject] = useState<SpaceProject | null>(null);
  const [limitOpen, setLimitOpen] = useState(false);
  const [createDialogKind, setCreateDialogKind] = useState<SpaceKind | null>(null);
  const extra = useExtraFiles();
  const [pendingTransfer, setPendingTransfer] = useState<{ project: SpaceProject; to: TransferTarget } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ project: SpaceProject; mode: "trash" | "purge" } | null>(null);
  const [emptyTrashOpen, setEmptyTrashOpen] = useState(false);
  const undoToast = useRef(0);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const coverTargetRef = useRef<SpaceProject | null>(null);

  // An undo only makes sense on the page that offered it.
  useEffect(() => () => toast.dismiss(undoToast.current), []);

  // Backfill credit fields for projects persisted before this metadata existed.
  useEffect(() => {
    setProjects((list) => {
      let changed = false;
      const next = list.map((project) => {
        const mode = project.creditMode as string | undefined;
        const valid = mode === "独立额度" || mode === "团队共享积分";
        const hasRemain = typeof project.creditRemaining === "number";
        const hasTotal = typeof project.creditTotal === "number" && project.creditTotal > 0;
        if (valid && hasRemain && hasTotal) return project;
        const seed = PROJECTS_SEED.find((item) => item.id === project.id);
        const remain = project.creditRemaining ?? seed?.creditRemaining ?? SPACE.points;
        changed = true;
        return {
          ...project,
          creditMode: valid ? project.creditMode : (seed?.creditMode ?? "独立额度"),
          creditRemaining: remain,
          creditTotal: hasTotal ? project.creditTotal : (seed?.creditTotal ?? Math.max(remain, SPACE.points)),
        };
      });
      return changed ? next : list;
    });
  }, [setProjects]);

  // Project menus use @ui-sdk/react Menu (portaled); it owns outside-press / Escape.

  useEffect(() => {
    if (!createOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!(event.target as HTMLElement | null)?.closest("[data-create-menu]")) {
        setCreateOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCreateOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [createOpen]);

  const nameOf = (project: SpaceProject) => project.name[lang];
  // Folder cards only need a total file count under the title.
  const summaryOf = (project: SpaceProject) => {
    const n = allProjectFiles(project, extra).length;
    return n > 0 ? copy.fileCount(n) : copy.noFiles;
  };
  const ownerOf = (project: SpaceProject) =>
    project.owner === "me" ? copy.owner.me : project.owner[lang];

  const teamBase = useMemo(() => {
    if (!activeTeam) return [];
    return teamLists[activeTeam.id] ?? (activeTeam.seed ? seedTeamSpaceProjects(activeTeam.name) : []);
  }, [activeTeam, teamLists]);
  const source = teamMode ? teamBase : projects;
  const live = useMemo(() => source.filter((p) => p.trashedDays === undefined), [source]);
  const trashed = useMemo(() => source.filter((p) => p.trashedDays !== undefined), [source]);

  const trashCount = trashed.length;

  // Project filters live in the list action bar; 素材库 / 资产库 stay in the header section tabs.
  const tabs: TabValue[] = ["all", "mine", "joined", "trash"];
  const inTrash = tab === "trash";

  const rows = useMemo(() => {
    const base = tab === "trash" ? trashed : live;
    const keyword = query.trim().toLowerCase();
    const filtered = base.filter((p) => {
      if (tab === "mine" && p.owner !== "me") return false;
      if (tab === "joined" && p.owner === "me") return false;
      if (keyword && !p.name[lang].toLowerCase().includes(keyword)) return false;
      return true;
    });
    // Always newest-edited first.
    return [...filtered].sort((a, b) => a.editedMin - b.editedMin);
  }, [lang, live, query, tab, trashed]);

  const filtering = Boolean(query.trim());
  const storage = teamMode
    ? activeTeam?.seed
      ? { used: TEAM.storageUsedGb, total: TEAM.storageTotalGb }
      : { used: 0, total: 10 }
    : { used: SPACE.storageUsedGb, total: SPACE.storageTotalGb };
  const storagePct = Math.min(100, (storage.used / storage.total) * 100);

  /** The seed team has an English name; teams created in the prototype keep what the user typed. */
  function teamLabel(team: { name: string; seed?: boolean }) {
    return team.seed && lang === "en" ? (TEAM_EN[team.name] ?? team.name) : team.name;
  }

  /** Projects are handed over to a different team — never the space they already live in. */
  const transferTargets: TransferTarget[] = identity.teams
    .filter((team) => team.id !== activeTeam?.id)
    .map((team) => ({ id: team.id, label: teamLabel(team) }));

  /** Hand a whole project over to another team: it leaves this space and lands in the team's list. */
  function commitTransfer(project: SpaceProject, to: TransferTarget) {
    const name = nameOf(project);
    const fromId = activeTeam?.id ?? null;
    const target = identity.teams.find((team) => team.id === to.id);
    if (!target) return;
    const moved: SpaceProject = {
      ...project,
      owner: { zh: target.name, en: teamLabel(target) },
      collaborators: [],
      creditMode: "团队共享积分",
      editedMin: 0,
    };
    updateSpace(fromId, (list) => list.filter((p) => p.id !== project.id));
    updateSpace(target.id, (list) => [moved, ...list]);
    setPendingTransfer(null);
    undoToast.current = toast.success(copy.tip.transferred(name, to.label), {
      actions: [
        {
          label: copy.tip.undo,
          onClick: () => {
            updateSpace(target.id, (list) => list.filter((p) => p.id !== project.id));
            updateSpace(fromId, (list) => [project, ...list]);
            toast.success(copy.tip.transferUndone(name));
          },
        },
      ],
    });
  }

  function changeView(next: ViewMode) {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* ignore */
    }
  }

  /** apply a change to whichever project list is currently shown (personal or the active team) */
  function mutate(change: (list: SpaceProject[]) => SpaceProject[]) {
    updateSpace(activeTeam?.id ?? null, change);
  }

  /** apply a change to the personal space (`null`) or to one specific team's project list */
  function updateSpace(teamId: string | null, change: (list: SpaceProject[]) => SpaceProject[]) {
    if (teamId === null) {
      setProjects(change);
      return;
    }
    const team = identity.teams.find((entry) => entry.id === teamId);
    setTeamLists((map) => {
      const current = map[teamId] ?? (team?.seed ? seedTeamSpaceProjects(team.name) : []);
      return { ...map, [teamId]: change(current) };
    });
  }

  function createProject(projectKind: SpaceKind = "film") {
    if (!activeTeam && projects.length >= PERSONAL_PROJECT_LIMIT) {
      setLimitOpen(true);
      return;
    }
    setCreateDialogKind(projectKind);
  }

  function commitCreateProject(payload: {
    kind: SpaceKind;
    name: string;
    creditMode: "团队共享积分" | "独立额度";
    creditTotal: number;
  }) {
    const project: SpaceProject = {
      id: `sp-new-${Date.now()}`,
      name: { zh: payload.name, en: payload.name },
      kind: payload.kind,
      status: "draft",
      progress: 0,
      editedMin: 0,
      hue: KIND_HUE[payload.kind],
      owner: "me",
      collaborators: [],
      items: 0,
      creditMode: payload.creditMode,
      creditRemaining: payload.creditTotal,
      creditTotal: payload.creditTotal,
    };
    mutate((list) => [project, ...list]);
    setTab("mine");
    setQuery("");
    setCreateDialogKind(null);
    toast.success(copy.created(project.name[lang]));
  }

  function runAction(project: SpaceProject, action: MenuAction | "open", payload?: string) {
    const name = nameOf(project);
    setMenuId(null);
    if (action === "open") {
      navigate(`/space/${project.id}`, { state: { project } });
      return;
    }
    if (action === "invite") {
      if (activeTeam?.seed) {
        navigate("/team", { state: { tab: "members", inviteProjectId: project.id } });
        return;
      }
      // No member console outside the seed team, so share a link instead.
      const link = `${window.location.origin}/space/${project.id}?invite=1`;
      const copied = navigator.clipboard?.writeText(link) ?? Promise.reject(new Error("no clipboard"));
      void copied.then(
        () => toast.success(copy.tip.inviteCopied(name)),
        () => toast.error(copy.tip.inviteFail),
      );
      return;
    }
    if (action === "details") {
      setDetailsProject(project);
      return;
    }
    if (action === "rename") {
      setRenamingId(project.id);
      setRenameValue(name);
    }
    if (action === "cover") {
      coverTargetRef.current = project;
      coverInputRef.current?.click();
    }
    if (action === "color") {
      const id = payload || undefined;
      mutate((list) => list.map((p) => (p.id === project.id ? { ...p, folderColor: id } : p)));
      return;
    }
    if (action === "duplicate") {
      if (!activeTeam && projects.length >= PERSONAL_PROJECT_LIMIT) {
        setLimitOpen(true);
        return;
      }
      const clone: SpaceProject = {
        ...project,
        id: `sp-copy-${Date.now()}`,
        name: {
          zh: `${project.name.zh}${ZH.copySuffix}`,
          en: `${project.name.en}${EN.copySuffix}`,
        },
        status: "draft",
        progress: 0,
        editedMin: 0,
        cover: project.cover,
        owner: "me",
        collaborators: [],
      };
      mutate((list) => [clone, ...list]);
      toast.success(copy.tip.duplicated(name));
    }
    if (action === "transfer") {
      const to = transferTargets.find((team) => team.id === payload);
      if (!to) return;
      setPendingTransfer({ project, to });
    }
    if (action === "trash") {
      setPendingDelete({ project, mode: "trash" });
    }
    if (action === "restore") {
      mutate((list) =>
        list.map((p) => {
          if (p.id !== project.id) return p;
          const { trashedDays: _removed, ...rest } = p;
          return { ...rest, editedMin: 0 };
        }),
      );
      toast.success(copy.tip.restored(name));
    }
    if (action === "purge") {
      setPendingDelete({ project, mode: "purge" });
    }
  }

  function confirmTrash(project: SpaceProject) {
    mutate((list) => list.map((p) => (p.id === project.id ? { ...p, trashedDays: 0 } : p)));
    toast.success(copy.tip.trashed(nameOf(project)));
    setPendingDelete(null);
  }

  function confirmPurge(project: SpaceProject) {
    mutate((list) => list.filter((p) => p.id !== project.id));
    toast.success(copy.tip.purged(nameOf(project)));
    setPendingDelete(null);
  }

  function commitRename(project: SpaceProject) {
    const next = renameValue.trim();
    const current = nameOf(project);
    if (renamingId !== project.id) return;
    if (!next) {
      toast.error(copy.tip.renameEmpty);
      setRenameValue(current);
      return;
    }
    if (next.length > 40) {
      toast.error(copy.tip.renameTooLong);
      return;
    }
    setRenamingId(null);
    if (next === current) return;
    mutate((list) => list.map((p) => (p.id === project.id ? { ...p, name: { zh: next, en: next } } : p)));
    toast.success(copy.tip.renamed(current, next));
  }

  function renderName(project: SpaceProject, name: string) {
    if (renamingId !== project.id) return <p className={styles.name}>{name}</p>;
    return (
      <input
        className={styles.renameInput}
        type="text"
        autoFocus
        maxLength={40}
        value={renameValue}
        aria-label={copy.tip.renameLabel}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => setRenameValue(event.target.value)}
        onBlur={() => {
          // Leaving the field with an empty name just cancels the rename.
          if (!renameValue.trim()) {
            setRenamingId(null);
            return;
          }
          commitRename(project);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") commitRename(project);
          if (event.key === "Escape") setRenamingId(null);
        }}
      />
    );
  }

  function emptyTrash() {
    mutate((list) => list.filter((p) => p.trashedDays === undefined));
    toast.success(copy.tip.emptied);
    setEmptyTrashOpen(false);
  }

  function clearFilters() {
    setQuery("");
  }

  function statusLabel(project: SpaceProject) {
    const base = copy.status[project.status];
    return project.status === "generating" ? `${base} ${project.progress}%` : base;
  }

  function collaboratorsOf(project: SpaceProject) {
    const people = project.owner === "me" ? project.collaborators : [ownerOf(project), ...project.collaborators];
    return people.slice(0, 3);
  }

  function renderStatus(status: SpaceStatus, label: string) {
    return (
      <span className={styles.status} data-status={status}>
        <i aria-hidden="true" />
        {label}
      </span>
    );
  }

  function renderPeople(project: SpaceProject) {
    const people = collaboratorsOf(project);
    if (people.length === 0) {
      return <span className={styles.metaMuted}>{ownerOf(project)}</span>;
    }
    return (
      <span className={styles.people}>
        <span className={styles.stack}>
          {people.map((person) => (
            <Avatar key={person} name={person} size="sm" />
          ))}
        </span>
        {project.owner !== "me" ? (
          <span className={styles.metaMuted}>{copy.owner.from(project.owner[lang])}</span>
        ) : null}
      </span>
    );
  }

  function creditRemainingOf(project: SpaceProject) {
    return project.creditRemaining ?? (activeTeam ? TEAM.remainingPoints : SPACE.points);
  }

  function creditTotalOf(project: SpaceProject) {
    const remain = creditRemainingOf(project);
    const total = project.creditTotal ?? (activeTeam ? TEAM.remainingPoints : SPACE.points);
    return Math.max(total, remain, 1);
  }

  function creditModeOf(project: SpaceProject) {
    return project.creditMode ?? (activeTeam ? "团队共享积分" : "独立额度");
  }

  function onCoverPicked(event: ChangeEvent<HTMLInputElement>) {
    const target = coverTargetRef.current;
    const blob = event.target.files?.[0];
    event.target.value = "";
    coverTargetRef.current = null;
    if (!target || !blob) return;
    if (!blob.type.startsWith("image/")) {
      toast.error(copy.tip.coverFail);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        toast.error(copy.tip.coverFail);
        return;
      }
      mutate((list) =>
        list.map((p) => (p.id === target.id ? { ...p, cover: result, editedMin: 0 } : p)),
      );
      toast.success(copy.tip.covered(nameOf(target)));
    };
    reader.readAsDataURL(blob);
  }

  function renderCover(project: SpaceProject, meta?: ReactNode) {
    return (
      <button
        type="button"
        className={styles.cover}
        style={{ "--h": project.hue } as React.CSSProperties}
        aria-label={`${copy.menu.open}: ${nameOf(project)}`}
        onClick={() => (inTrash ? undefined : runAction(project, "open"))}
        disabled={inTrash}
        data-custom={project.cover ? "" : undefined}
      >
        {project.cover ? (
          <img src={project.cover} alt="" className={styles.coverImage} />
        ) : (
          <span className={styles.coverIcon}>
            <UseAnimIcon name={PROJECT_ICON} size={40} aria-hidden="true" />
          </span>
        )}
        {meta ? <span className={styles.coverMeta}>{meta}</span> : null}
        {project.status === "generating" ? (
          <i className={styles.coverProgress} style={{ width: `${project.progress}%` }} aria-hidden="true" />
        ) : null}
      </button>
    );
  }

  function renderEmpty() {
    if (filtering) {
      return (
        <EmptyState
          title={copy.empty.noMatchTitle}
          description={copy.empty.noMatchDesc}
          icon={<UseAnimIcon name="documents-folder" size={28} hoverPlay aria-hidden="true" />}
          action={
            <Button type="button" variant="secondary" size="md" onClick={clearFilters}>
              {copy.empty.clear}
            </Button>
          }
        />
      );
    }
    if (tab === "trash") {
      return (
        <EmptyState
          title={copy.empty.trashTitle}
          description={copy.empty.trashDesc}
          icon={<UseAnimIcon name="documents-folder" size={28} hoverPlay aria-hidden="true" />}
        />
      );
    }
    if (tab === "joined") {
      return (
        <EmptyState
          title={copy.empty.sharedTitle}
          description={copy.empty.sharedDesc}
          icon={<UseAnimIcon name="documents-folder" size={28} hoverPlay aria-hidden="true" />}
        />
      );
    }
    const emptyTitle = tab === "mine" ? copy.empty.mineTitle : copy.empty.title;
    const emptyDesc = tab === "mine" ? copy.empty.mineDesc : copy.empty.desc;
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDesc}
        icon={<UseAnimIcon name="documents-folder" size={28} hoverPlay aria-hidden="true" />}
        action={
          <Button type="button" variant="primary" size="md" onClick={() => createProject()}>
            <UseAnimIcon name="indicators-plus" size={16} hoverPlay aria-hidden="true" />
            {copy.newProject}
          </Button>
        }
      />
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.spaceTitle}>
        <span className={styles.folderIcon} aria-hidden="true">
          <UseAnimIcon name="documents-folder" size={18} hoverPlay={false} />
        </span>
        <h1 className={styles.title}>{teamMode && activeTeam ? teamLabel(activeTeam) : copy.title}</h1>
        <Badge tone="info" size="sm">
          {teamMode ? copy.teamPlan : copy.plan}
        </Badge>
        <div className={styles.topRight}>
          <div className={styles.quota} data-warn={storagePct >= 90 || undefined}>
            <span className={styles.quotaLabel}>{copy.storage}</span>
            <b className={styles.quotaValue}>
              {storage.used} / {storage.total} GB
            </b>
            <span className={styles.meter} role="img" aria-label={`${storage.used} / ${storage.total} GB`}>
              <i style={{ width: `${storagePct}%` }} />
            </span>
          </div>
          {teamMode ? (
            <>
              <Button type="button" variant="secondary" size="sm" onClick={() => navigate("/team")}>
                {copy.teamManage}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => navigate("/team")}>
                {copy.invite}
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <header className={styles.topBar}>
        <div className={styles.topLeft}>
          <SegmentedControl
            className={styles.assetsTab}
            label={copy.sectionLabel}
            value={tab === "assets" ? "assets" : tab === "official" ? "official" : "projects"}
            size="sm"
            onValueChange={(next) => {
              if (next === "assets") setTab("assets");
              else if (next === "official") setTab("official");
              else if (tab === "assets" || tab === "official") setTab("all");
              setMenuId(null);
              setCreateOpen(false);
            }}
            options={[
              {
                value: "projects",
                label: copy.sections.projects,
                icon: <UseAnimIcon name="documents-folder" size={14} hoverPlay={false} aria-hidden="true" />,
              },
              {
                value: "assets",
                label: copy.sections.assets,
                icon: <UseAnimIcon name="playback-image" size={14} hoverPlay={false} aria-hidden="true" />,
              },
              {
                value: "official",
                label: copy.sections.official,
                icon: <UseAnimIcon name="layouts-layers-2" size={14} hoverPlay={false} aria-hidden="true" />,
              },
            ]}
          />
        </div>
        {tab === "assets" || tab === "official" ? (
          <div ref={setHeaderSlot} className={styles.headerSlot} />
        ) : (
          <label className={styles.search}>
            <UseAnimIcon name="tools-search" size={14} hoverPlay={false} aria-hidden="true" />
            <input
              type="search"
              placeholder={copy.search}
              aria-label={copy.search}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        )}
      </header>

      {tab === "assets" || tab === "official" ? (
        <AssetLibrary
          lang={lang}
          headerSlot={headerSlot}
          projects={live.map((project) => ({ id: project.id, name: project.name, hue: project.hue, items: project.items }))}
          availableSections={tab === "official" ? ["official"] : ["project", "favorites", "artists"]}
          initialSection={tab === "official" ? "official" : "project"}
        />
      ) : (
        <div className={styles.panel} role="tabpanel" aria-label={copy.tabs[tab]}>
          <section className={styles.listPanel}>
            <div className={styles.actionBar} data-menu-root>
              <div className={styles.actions}>
                <SegmentedControl
                  label={copy.tabsLabel}
                  value={tab}
                  onValueChange={(next) => {
                    setTab(next as TabValue);
                    setMenuId(null);
                    setCreateOpen(false);
                  }}
                  options={tabs.map((value) => ({
                    value,
                    label: copy.tabs[value],
                    accessory:
                      value === "trash" && trashCount > 0 ? (
                        <span className={styles.tabBadge} aria-label={`${trashCount}`}>
                          {trashCount}
                        </span>
                      ) : undefined,
                  }))}
                />
              </div>
              <div className={styles.actionEnd}>
              <div className={styles.toolCluster}>
                <SegmentedControl
                  className={styles.viewToggle}
                  label={copy.viewLabel}
                  value={view}
                  size="sm"
                  onValueChange={(next) => changeView(next as ViewMode)}
                  options={[
                    {
                      value: "grid",
                      ariaLabel: copy.views.grid,
                      icon: <UseAnimIcon name="layouts-layout-grid" size={14} hoverPlay={false} aria-hidden="true" />,
                    },
                    {
                      value: "list",
                      ariaLabel: copy.views.list,
                      icon: <UseAnimIcon name="layouts-layout-list" size={14} hoverPlay={false} aria-hidden="true" />,
                    },
                  ]}
                />
              </div>
                <div className={styles.createRoot} data-create-menu>
                  <button
                    type="button"
                    className={styles.createTrigger}
                    aria-haspopup="menu"
                    aria-expanded={createOpen}
                    aria-label={copy.newCreateGroup}
                    onClick={() => {
                      setMenuId(null);
                      setCreateOpen((open) => !open);
                    }}
                  >
                    <span className={styles.createLead}>
                      <UseAnimIcon name="indicators-plus" size={16} hoverPlay aria-hidden="true" />
                      {copy.newCreate}
                    </span>
                    <span className={styles.createSplit} aria-hidden="true" />
                    <span className={styles.createCaret} data-open={createOpen || undefined}>
                      <UseAnimIcon name="arrows-chevron-down" size={14} hoverPlay={false} aria-hidden="true" />
                    </span>
                  </button>
                  {createOpen ? (
                    <div className={styles.createMenu} role="menu" aria-label={copy.newCreateGroup}>
                      <button
                        type="button"
                        role="menuitem"
                        className={styles.menuItem}
                        onClick={() => {
                          setCreateOpen(false);
                          createProject();
                        }}
                      >
                        <span className={styles.menuIcon} aria-hidden="true">
                          <UseAnimIcon name={PROJECT_ICON} size={16} />
                        </span>
                        {copy.newProject}
                      </button>
                      <div className={styles.createMenuDivider} role="separator" />
                      {NEW_KINDS.map((projectKind) => (
                        <button
                          key={projectKind}
                          type="button"
                          role="menuitem"
                          className={styles.menuItem}
                          onClick={() => {
                            setCreateOpen(false);
                            createProject(projectKind);
                          }}
                        >
                          <span className={styles.menuIcon} aria-hidden="true">
                            <UseAnimIcon name={KIND_ICON[projectKind]} size={16} />
                          </span>
                          {copy.kinds[projectKind]}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {inTrash && trashed.length > 0 ? (
              <div className={styles.trashBar}>
                <p className={styles.trashNote}>{copy.trashNote(SPACE.trashRetentionDays)}</p>
                <Button type="button" variant="secondary" size="sm" onClick={() => setEmptyTrashOpen(true)}>
                  {copy.emptyTrash}
                </Button>
              </div>
            ) : null}

            {rows.length === 0 ? (
              renderEmpty()
            ) : view === "list" ? (
              <div className={styles.tableScroll}>
                <table className={styles.projectTable}>
                  <thead>
                    <tr>
                      <th scope="col">{copy.columns.project}</th>
                      <th scope="col">{copy.columns.status}</th>
                      <th scope="col">{copy.columns.people}</th>
                      <th scope="col">{inTrash ? copy.columns.trashWhen : copy.columns.when}</th>
                      <th scope="col"><span className={styles.srOnly}>{copy.columns.actions}</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((project) => {
                      const name = nameOf(project);
                      const when = inTrash
                        ? copy.trashLeft(Math.max(0, SPACE.trashRetentionDays - (project.trashedDays ?? 0)))
                        : copy.ago(project.editedMin);
                      return (
                        <tr key={project.id} className={styles.tableRow} data-open={menuId === project.id || undefined}>
                          <td>
                            <div className={styles.tableProject}>
                              {renderCover(project)}
                              <div className={styles.rowMain}>
                                {renderName(project, name)}
                                <p className={styles.meta}>{summaryOf(project)}</p>
                              </div>
                            </div>
                          </td>
                          <td>{renderStatus(project.status, statusLabel(project))}</td>
                          <td>{renderPeople(project)}</td>
                          <td>
                            <span className={styles.meta} data-warn={inTrash || undefined}>
                              {when}
                            </span>
                          </td>
                          <td className={styles.tableActions}>
                            <ProjectMenu
                              project={project}
                              name={name}
                              copy={copy}
                              trashed={inTrash}
                              targets={transferTargets}
                              lang={lang}
                              onOpenChange={(next) => {
                                setCreateOpen(false);
                                setMenuId(next ? project.id : null);
                              }}
                              onAction={(action, payload) => runAction(project, action, payload)}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <ul className={styles.projectList} data-view="grid" data-cols="4">
                {rows.map((project) => {
                  const name = nameOf(project);
                  const menu = (
                    <ProjectMenu
                      project={project}
                      name={name}
                      copy={copy}
                      trashed={inTrash}
                      targets={transferTargets}
                      lang={lang}
                      onOpenChange={(next) => {
                        setCreateOpen(false);
                        setMenuId(next ? project.id : null);
                      }}
                      onAction={(action, payload) => runAction(project, action, payload)}
                    />
                  );
                  const when = inTrash
                    ? copy.trashLeft(Math.max(0, SPACE.trashRetentionDays - (project.trashedDays ?? 0)))
                    : copy.ago(project.editedMin);
                  const allFiles = allProjectFiles(project, extra);
                  const creditMode = creditModeOf(project);
                  const fileLabel = allFiles.length > 0 ? copy.fileCount(allFiles.length) : copy.noFiles;

                  return (
                    <li key={project.id} className={styles.folderCard} data-open={menuId === project.id || undefined}>
                      <div className={styles.folderStage} aria-label={`${copy.menu.open}: ${name}`}>
                        <div className={styles.folderFit}>
                          <Folder
                            size="sm"
                            disabled={inTrash}
                            tint={folderTint(project.folderColor)}
                            cover={project.cover}
                            badge={
                              <span className={styles.folderCreditBadge} data-mode={creditMode}>
                                {copy.creditBadges[creditMode]}
                              </span>
                            }
                            foot={
                              inTrash ? null : (
                                <span className={styles.folderFileBadge}>{fileLabel}</span>
                              )
                            }
                            items={allFiles.map((file) => ({
                              title: file.name[lang],
                              subtitle: copy.fileKinds[file.kind],
                              icon: (
                                <UseAnimIcon
                                  name={FILE_KIND_ICON[file.kind]}
                                  size={16}
                                  hoverPlay={false}
                                  aria-hidden="true"
                                />
                              ),
                            }))}
                            onActivate={() => {
                              if (!inTrash) runAction(project, "open");
                            }}
                          />
                        </div>
                      </div>
                      <div className={styles.folderBody}>
                        <div className={styles.cardTitleRow}>
                          {renderName(project, name)}
                          {menu}
                        </div>
                        <div className={styles.folderMetaRow}>
                          {inTrash ? (
                            <p className={styles.meta}>{summaryOf(project)}</p>
                          ) : (
                            <p className={styles.creditRemain}>
                              <span
                                className={styles.creditPie}
                                style={{
                                  ["--credit-pct" as string]: `${Math.round(
                                    (creditRemainingOf(project) / creditTotalOf(project)) * 100,
                                  )}%`,
                                }}
                                aria-hidden="true"
                              />
                              <span>{copy.creditRemain(creditRemainingOf(project).toLocaleString("en-US"))}</span>
                            </p>
                          )}
                          <span className={styles.folderMetaWhen} data-warn={inTrash || undefined}>
                            {when}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}

      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        className={styles.hiddenInput}
        aria-hidden="true"
        tabIndex={-1}
        onChange={onCoverPicked}
      />
      <TransferProjectDialog
        open={pendingTransfer !== null}
        projectName={pendingTransfer ? nameOf(pendingTransfer.project) : ""}
        to={pendingTransfer?.to.label ?? ""}
        lang={lang}
        onClose={() => setPendingTransfer(null)}
        onConfirm={() => {
          if (pendingTransfer) commitTransfer(pendingTransfer.project, pendingTransfer.to);
        }}
      />
      {pendingDelete ? (
        <DeleteConfirmDialog
          lang={lang}
          title={
            pendingDelete.mode === "purge"
              ? copy.deleteConfirm.purgeTitle
              : copy.deleteConfirm.trashTitle
          }
          desc={
            pendingDelete.mode === "purge"
              ? copy.deleteConfirm.purgeDesc(nameOf(pendingDelete.project))
              : copy.deleteConfirm.trashDesc(nameOf(pendingDelete.project))
          }
          requiredText={nameOf(pendingDelete.project)}
          typeLabel={copy.deleteConfirm.typeLabel(nameOf(pendingDelete.project))}
          confirmLabel={
            pendingDelete.mode === "purge"
              ? copy.deleteConfirm.purgeAction
              : copy.deleteConfirm.trashAction
          }
          danger={pendingDelete.mode === "purge"}
          onClose={() => setPendingDelete(null)}
          onConfirm={() =>
            pendingDelete.mode === "purge"
              ? confirmPurge(pendingDelete.project)
              : confirmTrash(pendingDelete.project)
          }
        />
      ) : null}
      {emptyTrashOpen ? (
        <DeleteConfirmDialog
          lang={lang}
          title={copy.deleteConfirm.emptyTitle}
          desc={copy.deleteConfirm.emptyDesc(trashed.length)}
          requiredText={lang === "zh" ? "回收站" : "Trash"}
          typeLabel={copy.deleteConfirm.typeEmptyLabel}
          confirmLabel={copy.deleteConfirm.emptyAction}
          danger
          onClose={() => setEmptyTrashOpen(false)}
          onConfirm={emptyTrash}
        />
      ) : null}
      {detailsProject ? (
        <ProjectDetailsDialog
          project={detailsProject}
          name={nameOf(detailsProject)}
          admin={
            detailsProject.owner === "me"
              ? catalog.account.name
              : detailsProject.owner[lang]
          }
          copy={copy}
          onClose={() => setDetailsProject(null)}
          onCopied={() => toast.success(copy.tip.idCopied)}
        />
      ) : null}
      {createDialogKind ? (
        <CreateProjectDialog
          lang={lang}
          kind={createDialogKind}
          teamName={activeTeam?.name ?? null}
          onClose={() => setCreateDialogKind(null)}
          onSubmit={(payload) => commitCreateProject({ kind: createDialogKind, ...payload })}
        />
      ) : null}
      {limitOpen ? (
        <ProjectLimitDialog
          lang={lang}
          count={projects.length}
          limit={PERSONAL_PROJECT_LIMIT}
          onClose={() => setLimitOpen(false)}
          onUpgrade={() => {
            setLimitOpen(false);
            navigate("/vip");
          }}
        />
      ) : null}
    </div>
  );
}

function ProjectLimitDialog({
  lang,
  count,
  limit,
  onClose,
  onUpgrade,
}: {
  lang: "zh" | "en";
  count: number;
  limit: number;
  onClose: () => void;
  onUpgrade: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const pct = Math.min(100, Math.round((count / limit) * 100));
  const over = Math.max(0, count - limit);
  const limitMark = Math.round((limit / Math.max(count, limit)) * 100);
  const zh = lang === "zh";

  return (
    <div
      className={styles.detailsBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`${styles.detailsDialog} ${styles.limitDialog}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-limit-title"
      >
        <header className={styles.detailsHead}>
          <h2 id="project-limit-title" className={styles.detailsTitle}>
            {zh ? "已达项目创建上限" : "Project limit reached"}
          </h2>
          <button
            type="button"
            className={styles.detailsClose}
            aria-label={zh ? "关闭" : "Close"}
            onClick={onClose}
          >
            <UseAnimIcon name="indicators-circle-x" size={16} hoverPlay={false} aria-hidden="true" />
          </button>
        </header>

        <div className={styles.limitBody}>
          <p className={styles.limitDesc}>
            {zh
              ? `你当前为「免费版」，最多可创建 ${limit} 个项目。彻底删除项目或升级会员后可继续新建。`
              : `Your Free plan allows up to ${limit} projects. Permanently delete a project or upgrade to create more.`}
          </p>

          <div className={styles.limitCard}>
            <div className={styles.limitCardTop}>
              <span className={styles.limitIcon} aria-hidden="true">
                <UseAnimIcon name="documents-folder" size={18} hoverPlay={false} />
              </span>
              <span className={styles.limitLabel}>
                {zh ? "项目数量（含回收站）" : "Projects (incl. recycle bin)"}
              </span>
              <span className={styles.limitRatio}>
                <b data-over={over > 0 || undefined}>{count}</b>
                <span className={styles.limitRatioOf}>/{limit}</span>
              </span>
            </div>
            <div className={styles.limitTrack} aria-hidden="true">
              <i className={styles.limitFill} style={{ width: `${pct}%` }} />
              {over > 0 ? (
                <i className={styles.limitOver} style={{ left: `${limitMark}%` }} />
              ) : null}
              <i className={styles.limitTick} style={{ left: `${limitMark}%` }} />
            </div>
            <div className={styles.limitScale}>
              <span>{zh ? `免费版上限 ${limit} 个项目` : `Free limit ${limit} projects`}</span>
              <span className={styles.limitOverText}>
                {over > 0
                  ? zh
                    ? `超出 ${over} 个`
                    : `${over} over the limit`
                  : zh
                    ? "已达上限"
                    : "Limit reached"}
              </span>
            </div>
          </div>

          <p className={styles.limitTip}>
            <span className={styles.limitTipIcon} aria-hidden="true">
              <UseAnimIcon name="indicators-triangle-alert" size={16} hoverPlay={false} />
            </span>
            <span>
              {zh ? (
                <>
                  升级至 <b>个人标准版</b>，最多可创建 <b>10</b> 个项目
                </>
              ) : (
                <>
                  Upgrade to <b>Personal Standard</b> for up to <b>10</b> projects
                </>
              )}
            </span>
          </p>
        </div>

        <footer className={styles.limitFoot}>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            {zh ? "稍后再说" : "Later"}
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={onUpgrade}>
            {zh ? "升级会员" : "Upgrade"}
          </Button>
        </footer>
      </div>
    </div>
  );
}

/** Destructive-action confirmation: the confirm button only enables once the required name is typed in full. */
function DeleteConfirmDialog({
  lang,
  title,
  desc,
  requiredText,
  typeLabel,
  confirmLabel,
  danger,
  onClose,
  onConfirm,
}: {
  lang: "zh" | "en";
  title: string;
  desc: string;
  requiredText: string;
  typeLabel: string;
  confirmLabel: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const zh = lang === "zh";
  const [value, setValue] = useState("");
  const matches = value.trim() === requiredText.trim();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className={styles.detailsBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`${styles.detailsDialog} ${styles.deleteDialog}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-confirm-title"
      >
        <header className={styles.detailsHead}>
          <h2 id="delete-confirm-title" className={styles.detailsTitle}>
            {title}
          </h2>
          <button
            type="button"
            className={styles.detailsClose}
            aria-label={zh ? "关闭" : "Close"}
            onClick={onClose}
          >
            <UseAnimIcon name="indicators-circle-x" size={16} hoverPlay={false} aria-hidden="true" />
          </button>
        </header>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (matches) onConfirm();
          }}
        >
          <div className={styles.deleteBody}>
            <p className={styles.limitDesc}>{desc}</p>
            <label className={`${styles.deleteLabel} ${styles.srOnly}`} htmlFor="delete-confirm-input">
              {typeLabel}
            </label>
            <input
              id="delete-confirm-input"
              className={styles.deleteInput}
              type="text"
              autoFocus
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={value}
              placeholder={typeLabel}
              aria-invalid={value.length > 0 && !matches}
              aria-describedby={value.length > 0 && !matches ? "delete-confirm-hint" : undefined}
              onChange={(event) => setValue(event.target.value)}
            />
            {value.length > 0 && !matches ? (
              <p id="delete-confirm-hint" className={styles.deleteHint} aria-live="polite">
                {zh ? "名称不匹配，请重新输入" : "That doesn't match — try again"}
              </p>
            ) : null}
          </div>

          <footer className={styles.limitFoot}>
            <Button type="button" variant="secondary" size="sm" onClick={onClose}>
              {zh ? "取消" : "Cancel"}
            </Button>
            <Button type="submit" variant={danger ? "danger" : "primary"} size="sm" disabled={!matches}>
              {confirmLabel}
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
}

function ProjectDetailsDialog({
  project,
  name,
  admin,
  copy,
  onClose,
  onCopied,
}: {
  project: SpaceProject;
  name: string;
  admin: string;
  copy: CopyShape;
  onClose: () => void;
  onCopied: () => void;
}) {
  const publicId = projectPublicId(project.id);
  const created = projectCreatedAt(project.id, project.editedMin);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function copyId() {
    try {
      await navigator.clipboard.writeText(publicId);
      onCopied();
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div
      className={styles.detailsBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={styles.detailsDialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-details-title"
      >
        <header className={styles.detailsHead}>
          <h2 id="project-details-title" className={styles.detailsTitle}>
            {copy.details.title}
          </h2>
          <button type="button" className={styles.detailsClose} aria-label={copy.details.close} onClick={onClose}>
            <UseAnimIcon name="indicators-circle-x" size={16} hoverPlay={false} aria-hidden="true" />
          </button>
        </header>

        <dl className={styles.detailsList}>
          <div className={styles.detailsRow}>
            <dt>{copy.details.name}</dt>
            <dd>{name}</dd>
          </div>
          <div className={styles.detailsRow}>
            <dt>{copy.details.id}</dt>
            <dd className={styles.detailsId}>
              <span className={styles.detailsIdText}>{publicId}</span>
              <button type="button" className={styles.detailsCopy} aria-label={copy.details.copyId} onClick={copyId}>
                <UseAnimIcon name="code-copy" size={14} hoverPlay={false} aria-hidden="true" />
              </button>
            </dd>
          </div>
          <div className={styles.detailsRow}>
            <dt>{copy.details.created}</dt>
            <dd>{created}</dd>
          </div>
          <div className={styles.detailsRow}>
            <dt>{copy.details.admin}</dt>
            <dd>{admin}</dd>
          </div>
        </dl>

        <div className={styles.detailsFoot}>
          <Button type="button" variant="primary" size="md" onClick={onClose}>
            {copy.details.ok}
          </Button>
        </div>
      </div>
    </div>
  );
}

function CreateProjectDialog({
  lang,
  teamName,
  onClose,
  onSubmit,
}: {
  lang: "zh" | "en";
  kind: SpaceKind;
  teamName: string | null;
  onClose: () => void;
  onSubmit: (payload: { name: string; creditMode: "团队共享积分" | "独立额度"; creditTotal: number }) => void;
}) {
  const zh = lang === "zh";
  const isTeam = Boolean(teamName);
  const [name, setName] = useState("");
  const [adminId, setAdminId] = useState("");
  const [creditMode, setCreditMode] = useState<"团队共享积分" | "独立额度">(isTeam ? "团队共享积分" : "独立额度");
  const [quota, setQuota] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const parsedQuota = Number(quota.trim());
  const quotaValid =
    !isTeam ||
    creditMode === "团队共享积分" ||
    (quota.trim() !== "" && Number.isInteger(parsedQuota) && parsedQuota > 0);
  const canSubmit = name.trim().length > 0 && (!isTeam || adminId !== "") && quotaValid;

  const handleSubmit = () => {
    if (!canSubmit) return;
    const total = !isTeam
      ? SPACE.points
      : creditMode === "团队共享积分"
        ? TEAM.remainingPoints
        : parsedQuota;
    onSubmit({
      name: name.trim(),
      creditMode: isTeam ? creditMode : "独立额度",
      creditTotal: total,
    });
  };

  return (
    <div className={styles.detailsBackdrop} onClick={onClose}>
      <div
        className={`${styles.detailsDialog} ${styles.createDialog}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="space-create-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.detailsHead}>
          <div className={styles.createHeadTitle}>
            <h2 id="space-create-title" className={styles.detailsTitle}>
              {zh ? "新建项目" : "New project"}
            </h2>
            {teamName ? (
              <span className={styles.createTeamTag}>
                {zh ? `团队归属：${teamName}` : `Team: ${teamName}`}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            className={styles.detailsClose}
            aria-label={zh ? "取消" : "Cancel"}
            title={zh ? "取消" : "Cancel"}
            onClick={onClose}
          >
            <UseAnimIcon name="indicators-x" size={16} aria-hidden="true" />
          </button>
        </div>

        <form
          className={styles.createBody}
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
        >
          <div className={styles.createField}>
            <label htmlFor="space-create-name" className={styles.createLabel}>
              {zh ? "项目名称" : "Project name"}
              <span className={styles.createReq} aria-hidden="true">*</span>
            </label>
            <input
              id="space-create-name"
              type="text"
              className={styles.createInput}
              placeholder={zh ? "输入项目名称" : "Enter project name"}
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoFocus
            />
          </div>

          {isTeam ? (
            <>
              <div className={styles.createField}>
                <label htmlFor="space-create-admin" className={styles.createLabel}>
                  {zh ? "项目管理员" : "Project admin"}
                  <span className={styles.createReq} aria-hidden="true">*</span>
                </label>
                <div className={styles.createSelectWrap}>
                  <select
                    id="space-create-admin"
                    className={styles.createSelect}
                    data-empty={adminId === "" || undefined}
                    value={adminId}
                    onChange={(event) => setAdminId(event.target.value)}
                  >
                    <option value="">{zh ? "请选择项目管理员" : "Select project admin"}</option>
                    {MEMBERS.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                  <span className={styles.createSelectChevron} aria-hidden="true">
                    <UseAnimIcon name="arrows-chevron-down" size={14} hoverPlay={false} />
                  </span>
                </div>
              </div>

              <div className={styles.createField}>
                <span className={styles.createLabel}>{zh ? "项目积分模式" : "Project credit mode"}</span>
                <div className={styles.createModeGrid} role="radiogroup" aria-label={zh ? "项目积分模式" : "Project credit mode"}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={creditMode === "团队共享积分"}
                    className={styles.createModeCard}
                    data-selected={creditMode === "团队共享积分" || undefined}
                    onClick={() => setCreditMode("团队共享积分")}
                  >
                    <span className={styles.createModeBadge}>{zh ? "推荐" : "Recommended"}</span>
                    <span className={styles.createModeTitle}>{zh ? "团队共享积分" : "Shared team credits"}</span>
                    <span className={styles.createModeDesc}>
                      {zh
                        ? "直接消耗团队剩余积分，无需设置项目和成员额度。"
                        : "Draw directly from team credits without project or member quotas."}
                    </span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={creditMode === "独立额度"}
                    className={styles.createModeCard}
                    data-selected={creditMode === "独立额度" || undefined}
                    onClick={() => setCreditMode("独立额度")}
                  >
                    <span className={styles.createModeTitle}>{zh ? "项目独立额度" : "Project quota"}</span>
                    <span className={styles.createModeDesc}>
                      {zh ? "设置项目总额度，成员默认不限额" : "Set a total project quota; members are unlimited by default."}
                    </span>
                  </button>
                </div>
              </div>

              {creditMode === "独立额度" ? (
                <div className={styles.createField}>
                  <label htmlFor="space-create-quota" className={styles.createLabel}>
                    {zh ? "项目总额度" : "Project total quota"}
                    <span className={styles.createReq} aria-hidden="true">*</span>
                  </label>
                  <div className={styles.createQuotaWrap}>
                    <input
                      id="space-create-quota"
                      type="text"
                      inputMode="numeric"
                      className={`${styles.createInput} ${styles.createQuotaInput}`}
                      value={quota}
                      onChange={(event) => setQuota(event.target.value)}
                      aria-invalid={!quotaValid || undefined}
                    />
                    <span className={styles.createQuotaUnit}>{zh ? "积分" : "credits"}</span>
                  </div>
                  {!quotaValid ? (
                    <p className={styles.createError} role="alert">
                      {zh ? "请输入大于 0 的整数" : "Please enter an integer greater than 0"}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : null}

          <footer className={styles.createFoot}>
            <Button type="button" variant="secondary" size="md" onClick={onClose}>
              {zh ? "取消" : "Cancel"}
            </Button>
            <Button type="submit" variant="primary" size="md" disabled={!canSubmit}>
              {zh ? "创建项目" : "Create project"}
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
}
