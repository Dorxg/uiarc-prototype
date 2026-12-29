import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { toast, type ToastAction } from "@/components/arc/toast/toast";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  FILE_KIND_ICON,
  FILE_KIND_ORDER,
  PROJECTS_SEED,
  type FileKind,
  type ProjectFile,
  type SpaceProject,
  type SpaceStatus,
} from "./spaceData";
import {
  addProjectFile,
  allProjectFiles,
  deleteProjectFile,
  moveProjectFiles,
  renameProjectFile,
  setProjectFileCover,
  useExtraFiles,
} from "./spaceFileStore";
import { MoveFileDialog } from "./MoveFileDialog";
import styles from "./SpaceProjectPage.module.css";
import { findStoredProject } from "./spaceProjectStore";
import { findSeedTeamProject } from "./teamSpace";

const COPY = {
  zh: {
    back: "我的空间",
    me: "我",
    filesCount: (n: number) => `${n} 个文件`,
    status: { draft: "草稿", generating: "生成中", done: "已完成" } as Record<SpaceStatus, string>,
    ago: (min: number) => {
      if (min < 1) return "刚刚";
      if (min < 60) return `${min} 分钟前`;
      if (min < 60 * 24) return `${Math.floor(min / 60)} 小时前`;
      return `${Math.floor(min / 60 / 24)} 天前`;
    },
    edited: "最近编辑",
    from: (name: string) => `来自 ${name}`,
    tipCreated: (name: string) => `已新建「${name}」`,
    files: {
      title: "文件",
      all: "全部",
      kinds: { episode: "剧集", canvas: "画布", short: "短视频", script: "剧本" } as Record<FileKind, string>,
      open: (name: string) => `打开「${name}」（原型）`,
      new: "新建文件",
      newMenu: "选择文件类型",
      empty: "还没有文件。新建一个剧集、画布、短视频或剧本，开始创作。",
      noneOfKind: "这一类还没有文件",
      more: (name: string) => `${name} 更多操作`,
      rename: "重命名",
      cover: "改封面",
      move: "移动文件",
      handedTo: (who: string) => `负责人 ${who}`,
      delete: "删除",
      renameLabel: "文件名称",
      renameEmpty: "文件名称不能为空",
      renameTooLong: "文件名称不超过 40 个字",
      renamed: (from: string, to: string) => `已将「${from}」重命名为「${to}」`,
      covered: (name: string) => `已更新「${name}」的封面`,
      coverFail: "请选择一张图片作为封面",
      movedOne: (name: string, project: string) => `已将「${name}」移动到「${project}」`,
      movedMany: (n: number, project: string) => `已将 ${n} 个文件移动到「${project}」`,
      undo: "撤销",
      goThere: "前往",
      selected: (n: number) => `已选 ${n} 个`,
      count: (n: number) => `${n} 个文件`,
      select: "选择",
      cancelSelect: "取消选择",
      selectAll: "全选",
      clear: "清空",
      moveSelected: "移动",
      dropHere: "放到这里",
      deleted: (name: string) => `已删除「${name}」`,
      movingLock: "移动中，请勿操作",
    },
    notFoundTitle: "找不到这个项目",
    notFoundDesc: "它可能已被移除，或者链接不正确。",
  },
  en: {
    back: "My space",
    me: "Me",
    filesCount: (n: number) => `${n} ${n === 1 ? "file" : "files"}`,
    status: { draft: "Draft", generating: "Generating", done: "Done" } as Record<SpaceStatus, string>,
    ago: (min: number) => {
      if (min < 1) return "Just now";
      if (min < 60) return `${min} min ago`;
      if (min < 60 * 24) return `${Math.floor(min / 60)} h ago`;
      return `${Math.floor(min / 60 / 24)} d ago`;
    },
    edited: "Last edited",
    from: (name: string) => `From ${name}`,
    tipCreated: (name: string) => `Created “${name}”`,
    files: {
      title: "Files",
      all: "All",
      kinds: { episode: "Episodes", canvas: "Canvas", short: "Shorts", script: "Script" } as Record<FileKind, string>,
      open: (name: string) => `Opening “${name}” (prototype)`,
      new: "New file",
      newMenu: "Choose a file type",
      empty: "No files yet. Create an episode, canvas, short or script to start.",
      noneOfKind: "No files of this type yet",
      more: (name: string) => `More actions for ${name}`,
      rename: "Rename",
      cover: "Change cover",
      move: "Move file",
      handedTo: (who: string) => `Owner ${who}`,
      delete: "Delete",
      renameLabel: "File name",
      renameEmpty: "File name can't be empty",
      renameTooLong: "File name can be up to 40 characters",
      renamed: (from: string, to: string) => `Renamed “${from}” to “${to}”`,
      covered: (name: string) => `Updated cover for “${name}”`,
      coverFail: "Pick an image for the cover",
      movedOne: (name: string, project: string) => `Moved “${name}” to “${project}”`,
      movedMany: (n: number, project: string) => `Moved ${n} files to “${project}”`,
      undo: "Undo",
      goThere: "Open",
      selected: (n: number) => `${n} selected`,
      count: (n: number) => `${n} ${n === 1 ? "file" : "files"}`,
      select: "Select",
      cancelSelect: "Cancel",
      selectAll: "Select all",
      clear: "Clear",
      moveSelected: "Move",
      dropHere: "Drop here",
      deleted: (name: string) => `Deleted “${name}”`,
      movingLock: "Moving, please don’t operate",
    },
    notFoundTitle: "Project not found",
    notFoundDesc: "It may have been removed, or the link is wrong.",
  },
};

export function SpaceProjectPage() {
  const { locale } = useLocale();
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const { projectId } = useParams();
  const location = useLocation();
  const [fileTab, setFileTab] = useState<FileKind | "all">("all");
  const extra = useExtraFiles();

  const fromState = (location.state as { project?: SpaceProject } | null)?.project;
  const project =
    fromState ??
    PROJECTS_SEED.find((item) => item.id === projectId) ??
    findStoredProject(projectId ?? "") ??
    findSeedTeamProject(projectId ?? "");

  const undoToast = useRef(0);

  // An undo only makes sense on the page that offered it.
  useEffect(() => () => toast.dismiss(undoToast.current), [projectId]);

  function showTip(message: string, extras?: { undo?: () => void; goTo?: SpaceProject }) {
    const actions: ToastAction[] = [];
    const { undo, goTo } = extras ?? {};
    if (undo) actions.push({ label: copy.files.undo, onClick: undo });
    if (goTo) {
      actions.push({
        label: copy.files.goThere,
        onClick: () => navigate(`/space/${goTo.id}`, { state: { project: goTo } }),
      });
    }
    const id = toast.success(message, { actions });
    if (actions.length > 0) undoToast.current = id;
  }

  const back = (
    <Button type="button" variant="secondary" size="sm" onClick={() => navigate("/space")}>
      <UseAnimIcon name="arrows-chevron-left" size={14} aria-hidden="true" />
      {copy.back}
    </Button>
  );

  if (!project) {
    return (
      <div className={styles.page}>
        <div className={styles.topbar}>{back}</div>
        <EmptyState
          title={copy.notFoundTitle}
          description={copy.notFoundDesc}
          icon={<UseAnimIcon name="documents-folder" size={28} aria-hidden="true" />}
        />
      </div>
    );
  }

  const name = project.name[lang];
  const projectFiles = allProjectFiles(project, extra);
  const statusLabel =
    project.status === "generating"
      ? `${copy.status.generating} ${project.progress}%`
      : copy.status[project.status];

  function openFile(file: ProjectFile) {
    navigate(`/space/${project!.id}/files/${file.id}`, { state: { project } });
  }

  return (
    <div className={styles.page}>
      <div className={styles.topbar}>{back}</div>

      <header className={styles.titleBar}>
        <span className={styles.folderIcon} aria-hidden="true">
          <UseAnimIcon name="documents-folder" size={18} aria-hidden="true" />
        </span>
        <div className={styles.titleMain}>
          <h1 className={styles.title}>{name}</h1>
          <p className={styles.subMeta}>
            <span>{copy.filesCount(projectFiles.length)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {copy.edited} {copy.ago(project.editedMin)}
            </span>
            <span aria-hidden="true">·</span>
            <span className={styles.status} data-status={project.status}>
              <i aria-hidden="true" />
              {statusLabel}
            </span>
          </p>
        </div>
      </header>

      <FilesSection
        project={project}
        files={projectFiles}
        lang={lang}
        tab={fileTab}
        onTab={setFileTab}
        onOpen={openFile}
        onCreate={(kind) => {
          const file = addProjectFile(project, kind);
          setFileTab(kind);
          showTip(copy.tipCreated(file.name[lang]));
        }}
        onMoved={(result, names, target) => {
          const message =
            names.length === 1
              ? copy.files.movedOne(names[0], target.name[lang])
              : copy.files.movedMany(names.length, target.name[lang]);
          showTip(message, { undo: result.undo, goTo: target });
        }}
        onTip={showTip}
        copy={copy}
      />

    </div>
  );
}

type FilesCopy = (typeof COPY)["zh"];

function FilesSection({
  project,
  files,
  lang,
  tab,
  onTab,
  onOpen,
  onCreate,
  onMoved,
  onTip,
  copy,
}: {
  project: SpaceProject;
  files: ProjectFile[];
  lang: "zh" | "en";
  tab: FileKind | "all";
  onTab: (tab: FileKind | "all") => void;
  onOpen: (file: ProjectFile) => void;
  onCreate: (kind: FileKind) => void;
  onMoved: (
    result: NonNullable<ReturnType<typeof moveProjectFiles>>,
    names: string[],
    target: SpaceProject,
  ) => void;
  onTip: (message: string, actions?: { undo?: () => void }) => void;
  copy: FilesCopy;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [fileMenuId, setFileMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [moveIds, setMoveIds] = useState<string[] | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropOver, setDropOver] = useState(false);
  const [movingIds, setMovingIds] = useState<string[]>([]);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const coverTargetRef = useRef<string | null>(null);
  const moveTimerRef = useRef(0);
  const pendingMoveRef = useRef<{ ids: string[]; names: string[]; from: SpaceProject; target: SpaceProject } | null>(null);
  const onMovedRef = useRef(onMoved);
  onMovedRef.current = onMoved;
  const visible = tab === "all" ? files : files.filter((file) => file.kind === tab);
  const tabs: (FileKind | "all")[] = ["all", ...FILE_KIND_ORDER];
  const selectedVisible = selected.filter((id) => visible.some((file) => file.id === id) && !movingIds.includes(id));
  const moving = movingIds.length > 0;

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!(event.target as HTMLElement | null)?.closest("[data-new-file]")) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [menuOpen]);

  useEffect(() => {
    if (!fileMenuId) return;
    const onPointer = (event: PointerEvent) => {
      if (!(event.target as HTMLElement | null)?.closest("[data-file-menu]")) setFileMenuId(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFileMenuId(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [fileMenuId]);

  function startRename(file: ProjectFile) {
    if (movingIds.includes(file.id)) return;
    setFileMenuId(null);
    setRenamingId(file.id);
    setRenameValue(file.name[lang]);
  }

  function commitRename(file: ProjectFile) {
    const next = renameValue.trim();
    const current = file.name[lang];
    if (!next) {
      toast.error(copy.files.renameEmpty);
      setRenamingId(null);
      return;
    }
    if (next.length > 40) {
      toast.error(copy.files.renameTooLong);
      return;
    }
    if (next !== current) {
      renameProjectFile(project, file.id, { ...file.name, [lang]: next });
      onTip(copy.files.renamed(current, next));
    }
    setRenamingId(null);
  }

  function pickCover(file: ProjectFile) {
    if (movingIds.includes(file.id)) return;
    setFileMenuId(null);
    coverTargetRef.current = file.id;
    coverInputRef.current?.click();
  }

  function onCoverPicked(event: ChangeEvent<HTMLInputElement>) {
    const fileId = coverTargetRef.current;
    const blob = event.target.files?.[0];
    event.target.value = "";
    coverTargetRef.current = null;
    if (!fileId || !blob) return;
    if (!blob.type.startsWith("image/")) {
      toast.error(copy.files.coverFail);
      return;
    }
    const named = files.find((item) => item.id === fileId);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        toast.error(copy.files.coverFail);
        return;
      }
      setProjectFileCover(project, fileId, result);
      onTip(copy.files.covered(named?.name[lang] ?? ""));
    };
    reader.readAsDataURL(blob);
  }

  function removeFile(file: ProjectFile) {
    if (movingIds.includes(file.id)) return;
    setFileMenuId(null);
    if (deleteProjectFile(project, file.id)) onTip(copy.files.deleted(file.name[lang]));
  }

  function finishPendingMove(updateUi: boolean) {
    const pending = pendingMoveRef.current;
    if (moveTimerRef.current) {
      window.clearTimeout(moveTimerRef.current);
      moveTimerRef.current = 0;
    }
    pendingMoveRef.current = null;
    if (!pending) return;
    setMovingIds([]);
    const result = moveProjectFiles(pending.from, pending.target, pending.ids);
    if (result && updateUi) onMovedRef.current(result, pending.names, pending.target);
  }

  function toggleSelect(id: string) {
    if (movingIds.includes(id)) return;
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  function openMove(ids: string[]) {
    if (moving || ids.length === 0) return;
    setFileMenuId(null);
    setMoveIds(ids);
  }

  function commitMove(target: SpaceProject) {
    if (!moveIds || moveIds.length === 0 || moving) return;
    const ids = moveIds;
    const names = files.filter((file) => ids.includes(file.id)).map((file) => file.name[lang]);
    setMoveIds(null);
    setSelecting(false);
    setSelected([]);
    setFileMenuId(null);
    setMovingIds(ids);
    pendingMoveRef.current = { ids, names, from: project, target };
    moveTimerRef.current = window.setTimeout(() => finishPendingMove(true), 20000);
  }

  useEffect(() => () => finishPendingMove(false), [project.id]);

  return (
    <section className={styles.files} aria-label={copy.files.title}>
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        className={styles.hiddenInput}
        aria-hidden="true"
        tabIndex={-1}
        onChange={onCoverPicked}
      />

      <div className={styles.filesHead}>
        <div className={styles.tabs} role="tablist" aria-label={copy.files.title}>
          {tabs.map((value) => {
            const label = value === "all" ? copy.files.all : copy.files.kinds[value];
            const active = tab === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                className={styles.tab}
                onClick={() => onTab(value)}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className={styles.headActions}>
          {files.length > 0 ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelecting((on) => !on);
                setSelected([]);
                setFileMenuId(null);
              }}
            >
              {selecting ? copy.files.cancelSelect : copy.files.select}
            </Button>
          ) : null}
          <div className={styles.newFileRoot} data-new-file>
            <Button
              type="button"
              variant="primary"
              size="sm"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <UseAnimIcon name="indicators-plus" size={14} aria-hidden="true" />
              {copy.files.new}
            </Button>
            {menuOpen ? (
              <div className={styles.newFileMenu} role="menu" aria-label={copy.files.newMenu}>
                {FILE_KIND_ORDER.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    role="menuitem"
                    className={styles.newFileItem}
                    onClick={() => {
                      setMenuOpen(false);
                      onCreate(kind);
                    }}
                  >
                    <UseAnimIcon name={FILE_KIND_ICON[kind]} size={16} aria-hidden="true" />
                    {copy.files.kinds[kind]}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {selecting ? (
        <div className={styles.selectBar} role="toolbar" aria-label={copy.files.select}>
          <div className={styles.selectMeta}>
            <span className={styles.selectCount} aria-live="polite">
              {copy.files.selected(selectedVisible.length)}
            </span>
            {selectedVisible.length > 0 ? (
              <button type="button" className={styles.selectLink} onClick={() => setSelected([])}>
                {copy.files.clear}
              </button>
            ) : null}
          </div>
          <div className={styles.selectActions}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={moving || selectedVisible.length === visible.filter((file) => !movingIds.includes(file.id)).length}
              onClick={() => setSelected(visible.filter((file) => !movingIds.includes(file.id)).map((file) => file.id))}
            >
              {copy.files.selectAll}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={moving || selectedVisible.length === 0}
              onClick={() => openMove(selectedVisible)}
            >
              <UseAnimIcon name="documents-folder" size={14} aria-hidden="true" />
              {copy.files.moveSelected}
            </Button>
          </div>
        </div>
      ) : null}

      {files.length === 0 ? (
        <p className={styles.empty}>{copy.files.empty}</p>
      ) : visible.length === 0 ? (
        <p className={styles.empty}>{copy.files.noneOfKind}</p>
      ) : (
        <ul className={styles.fileGrid}>
          {visible.map((file) => {
            const name = file.name[lang];
            const menuOpenForFile = fileMenuId === file.id;
            const renaming = renamingId === file.id;

            const isSelected = selected.includes(file.id);
            const busy = movingIds.includes(file.id);
            return (
              <li key={file.id} data-open={menuOpenForFile || undefined}>
                <article
                  className={styles.fileCard}
                  data-open={menuOpenForFile || undefined}
                  data-selected={isSelected || undefined}
                  data-dragging={draggingId === file.id || undefined}
                  data-busy={busy || undefined}
                  aria-busy={busy || undefined}
                  draggable={!selecting && !renaming && !busy}
                  onDragStart={(event) => {
                    if (selecting || renaming || busy) {
                      event.preventDefault();
                      return;
                    }
                    setDraggingId(file.id);
                    event.dataTransfer.setData("application/x-uiarc-file", file.id);
                    event.dataTransfer.effectAllowed = "move";
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setDropOver(false);
                  }}
                >
                  {selecting ? (
                    <label className={styles.check}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={busy}
                        onChange={() => toggleSelect(file.id)}
                        aria-label={name}
                      />
                      <span aria-hidden="true">
                        <svg viewBox="0 0 12 12" fill="none">
                          <path d="M2.5 6.3 5 8.7l4.5-5" />
                        </svg>
                      </span>
                    </label>
                  ) : null}
                  <button
                    type="button"
                    className={styles.fileThumb}
                    data-kind={file.kind}
                    data-cover={file.cover ? "true" : undefined}
                    data-busy={busy || undefined}
                    disabled={busy}
                    aria-busy={busy || undefined}
                    aria-label={busy ? `${name}，${copy.files.movingLock}` : undefined}
                    onClick={() => {
                      if (busy) return;
                      selecting ? toggleSelect(file.id) : onOpen(file);
                    }}
                  >
                    <span className={styles.fileSheet} aria-hidden={file.cover && !busy ? true : undefined}>
                      {file.cover ? (
                        <img src={file.cover} alt="" className={styles.fileCover} />
                      ) : null}
                      {!file.cover || busy ? (
                        <span className={styles.filePreview} data-kind={file.kind} data-busy={busy || undefined}>
                          <span className={styles.fileThumbIcon} data-busy={busy || undefined}>
                            {busy ? (
                              <span className={styles.fileBusySpin} aria-hidden="true">
                                <svg viewBox="0 0 32 32" focusable="false">
                                  <circle className={styles.fileBusyTrack} cx="16" cy="16" r="12.5" />
                                  <circle className={styles.fileBusyArc} cx="16" cy="16" r="12.5" />
                                </svg>
                              </span>
                            ) : (
                              <UseAnimIcon name={FILE_KIND_ICON[file.kind]} size={28} aria-hidden="true" />
                            )}
                          </span>
                          {busy ? (
                            <span className={styles.fileBusyLabel} role="status">
                              {copy.files.movingLock}
                            </span>
                          ) : null}
                          {!busy && file.kind === "episode" ? (
                            <span className={styles.fileFilm} aria-hidden="true">
                              <i />
                              <i />
                              <i />
                            </span>
                          ) : null}
                          {!busy && file.kind === "canvas" ? (
                            <span className={styles.fileGridPreview} aria-hidden="true" />
                          ) : null}
                          {!busy && file.kind === "short" ? (
                            <span className={styles.fileClip} aria-hidden="true">
                              <i />
                            </span>
                          ) : null}
                          {!busy && file.kind === "script" ? (
                            <span className={styles.fileScript} aria-hidden="true">
                              <i />
                              <i />
                              <i />
                              <i />
                            </span>
                          ) : null}
                        </span>
                      ) : null}
                      <span className={styles.fileFold} aria-hidden="true" />
                      {file.status === "generating" ? (
                        <span className={styles.fileProgressTrack} aria-hidden="true">
                          <i style={{ width: `${file.progress}%` }} />
                        </span>
                      ) : null}
                    </span>
                  </button>

                  <div className={styles.fileBody}>
                    <div className={styles.fileTitleRow}>
                      {renaming ? (
                        <input
                          className={styles.renameInput}
                          value={renameValue}
                          aria-label={copy.files.renameLabel}
                          autoFocus
                          onChange={(event) => setRenameValue(event.target.value)}
                          onBlur={() => commitRename(file)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              commitRename(file);
                            }
                            if (event.key === "Escape") {
                              event.preventDefault();
                              setRenamingId(null);
                            }
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          className={styles.fileName}
                          disabled={busy}
                          onClick={() => {
                            if (!busy) onOpen(file);
                          }}
                        >
                          {name}
                        </button>
                      )}

                      <div className={styles.menuRoot} data-file-menu>
                        <button
                          type="button"
                          className={styles.moreBtn}
                          aria-label={copy.files.more(name)}
                          aria-haspopup="menu"
                          aria-expanded={menuOpenForFile}
                          disabled={busy}
                          onClick={() => {
                            if (busy) return;
                            setFileMenuId((id) => (id === file.id ? null : file.id));
                          }}
                        >
                          <UseAnimIcon name="indicators-more" size={16} hoverPlay={false} aria-hidden="true" />
                        </button>
                        {menuOpenForFile ? (
                          <div className={styles.menuPopover} role="menu">
                            <div className={styles.menuGroup}>
                              <MenuItem
                                icon="documents-file-pen-line"
                                label={copy.files.rename}
                                onClick={() => startRename(file)}
                              />
                              <MenuItem
                                icon="playback-image"
                                label={copy.files.cover}
                                onClick={() => pickCover(file)}
                              />
                              <MenuItem
                                icon="documents-folder"
                                label={copy.files.move}
                                onClick={() => openMove([file.id])}
                              />
                            </div>
                            <div className={styles.menuSep} role="separator" />
                            <div className={styles.menuGroup}>
                              <MenuItem
                                icon="documents-trash"
                                label={copy.files.delete}
                                tone="danger"
                                onClick={() => removeFile(file)}
                              />
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className={styles.fileMeta}>
                      <span>{copy.files.kinds[file.kind]}</span>
                      <span>{copy.ago(file.editedMin)}</span>
                      {file.handedTo ? <span>{copy.files.handedTo(file.handedTo)}</span> : null}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      <div
        className={styles.dropZone}
        data-active={dropOver || undefined}
        data-dragging={draggingId ? "true" : undefined}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes("application/x-uiarc-file")) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          setDropOver(true);
        }}
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
          setDropOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDropOver(false);
          const id = event.dataTransfer.getData("application/x-uiarc-file") || draggingId;
          setDraggingId(null);
          if (id && !movingIds.includes(id)) openMove([id]);
        }}
      >
        <UseAnimIcon name="documents-folder" size={16} aria-hidden="true" />
        <span>{copy.files.dropHere}</span>
      </div>

      <MoveFileDialog
        open={moveIds != null}
        currentProjectId={project.id}
        subject={
          moveIds && moveIds.length === 1
            ? `「${files.find((file) => file.id === moveIds[0])?.name[lang] ?? ""}」`
            : copy.files.count(moveIds?.length ?? 0)
        }
        lang={lang}
        onClose={() => setMoveIds(null)}
        onPick={commitMove}
      />
    </section>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  tone,
}: {
  icon: string;
  label: string;
  onClick: () => void;
  tone?: "danger";
}) {
  return (
    <button
      type="button"
      className={`${styles.menuItem} ${tone === "danger" ? styles.menuDanger : ""}`}
      role="menuitem"
      onClick={onClick}
    >
      <span className={styles.menuIcon} aria-hidden="true">
        <UseAnimIcon name={icon} size={16} />
      </span>
      {label}
    </button>
  );
}
