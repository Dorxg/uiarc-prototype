import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  FILE_KIND_EXT,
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
  handOverProjectFiles,
  moveProjectFiles,
  renameProjectFile,
  setProjectFileCover,
  useExtraFiles,
} from "./spaceFileStore";
import { MoveFileDialog } from "./MoveFileDialog";
import { HandOverDialog } from "./HandOverDialog";
import { transferTargetsOf } from "./spaceMembers";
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
      handOver: "移交文件",
      handedTo: (who: string) => `负责人 ${who}`,
      handedOne: (name: string, who: string) => `已将「${name}」移交给 ${who}`,
      handedMany: (n: number, who: string) => `已将 ${n} 个文件移交给 ${who}`,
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
      handOverSelected: "移交",
      dropHere: "放到这里",
      deleted: (name: string) => `已删除「${name}」`,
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
      handOver: "Hand over file",
      handedTo: (who: string) => `Owner ${who}`,
      handedOne: (name: string, who: string) => `Handed “${name}” over to ${who}`,
      handedMany: (n: number, who: string) => `Handed ${n} files over to ${who}`,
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
      handOverSelected: "Hand over",
      dropHere: "Drop here",
      deleted: (name: string) => `Deleted “${name}”`,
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
  const [tip, setTip] = useState("");
  const [undo, setUndo] = useState<null | (() => void)>(null);
  const [goTo, setGoTo] = useState<SpaceProject | null>(null);
  const [fileTab, setFileTab] = useState<FileKind | "all">("all");
  const extra = useExtraFiles();

  const fromState = (location.state as { project?: SpaceProject } | null)?.project;
  const project =
    fromState ??
    PROJECTS_SEED.find((item) => item.id === projectId) ??
    findStoredProject(projectId ?? "") ??
    findSeedTeamProject(projectId ?? "");

  const tipTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (tipTimer.current) window.clearTimeout(tipTimer.current);
    setTip("");
    setUndo(null);
    setGoTo(null);
  }, [projectId]);

  function showTip(message: string, actions?: { undo?: () => void; goTo?: SpaceProject }) {
    setTip(message);
    setUndo(() => actions?.undo ?? null);
    setGoTo(actions?.goTo ?? null);
    if (tipTimer.current) window.clearTimeout(tipTimer.current);
    tipTimer.current = window.setTimeout(() => {
      setTip("");
      setUndo(null);
      setGoTo(null);
    }, 8000);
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

      {tip ? (
        <p className={styles.note} role="status">
          <span>{tip}</span>
          {undo ? (
            <button
              type="button"
              className={styles.noteAction}
              onClick={() => {
                undo();
                setTip("");
                setUndo(null);
                setGoTo(null);
              }}
            >
              {copy.files.undo}
            </button>
          ) : null}
          {goTo ? (
            <button
              type="button"
              className={styles.noteAction}
              onClick={() => navigate(`/space/${goTo.id}`, { state: { project: goTo } })}
            >
              {copy.files.goThere}
            </button>
          ) : null}
        </p>
      ) : null}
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
  const [handIds, setHandIds] = useState<string[] | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropOver, setDropOver] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const coverTargetRef = useRef<string | null>(null);
  const visible = tab === "all" ? files : files.filter((file) => file.kind === tab);
  const tabs: (FileKind | "all")[] = ["all", ...FILE_KIND_ORDER];
  const selectedVisible = selected.filter((id) => visible.some((file) => file.id === id));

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
    setFileMenuId(null);
    setRenamingId(file.id);
    setRenameValue(file.name[lang]);
  }

  function commitRename(file: ProjectFile) {
    const next = renameValue.trim();
    const current = file.name[lang];
    if (!next) {
      onTip(copy.files.renameEmpty);
      setRenamingId(null);
      return;
    }
    if (next.length > 40) {
      onTip(copy.files.renameTooLong);
      return;
    }
    if (next !== current) {
      renameProjectFile(project, file.id, { ...file.name, [lang]: next });
      onTip(copy.files.renamed(current, next));
    }
    setRenamingId(null);
  }

  function pickCover(file: ProjectFile) {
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
      onTip(copy.files.coverFail);
      return;
    }
    const named = files.find((item) => item.id === fileId);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        onTip(copy.files.coverFail);
        return;
      }
      setProjectFileCover(project, fileId, result);
      onTip(copy.files.covered(named?.name[lang] ?? ""));
    };
    reader.readAsDataURL(blob);
  }

  function removeFile(file: ProjectFile) {
    setFileMenuId(null);
    if (deleteProjectFile(project, file.id)) onTip(copy.files.deleted(file.name[lang]));
  }

  function toggleSelect(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  function openMove(ids: string[]) {
    if (ids.length === 0) return;
    setFileMenuId(null);
    setMoveIds(ids);
  }

  function openHandOver(ids: string[]) {
    if (ids.length === 0) return;
    setFileMenuId(null);
    setHandIds(ids);
  }

  function commitHandOver(member: string) {
    if (!handIds || handIds.length === 0) return;
    const ids = handIds;
    const names = files.filter((file) => ids.includes(file.id)).map((file) => file.name[lang]);
    setHandIds(null);
    setSelecting(false);
    setSelected([]);
    const result = handOverProjectFiles(project, ids, member);
    if (result) {
      onTip(
        names.length === 1 ? copy.files.handedOne(names[0], member) : copy.files.handedMany(names.length, member),
        { undo: result.undo },
      );
    }
  }

  function commitMove(target: SpaceProject) {
    if (!moveIds || moveIds.length === 0) return;
    const ids = moveIds;
    const names = files.filter((file) => ids.includes(file.id)).map((file) => file.name[lang]);
    setMoveIds(null);
    setSelecting(false);
    setSelected([]);
    const result = moveProjectFiles(project, target, ids);
    if (result) onMoved(result, names, target);
  }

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
          <span className={styles.selectCount}>{copy.files.selected(selectedVisible.length)}</span>
          <button
            type="button"
            className={styles.selectLink}
            onClick={() => setSelected(visible.map((file) => file.id))}
          >
            {copy.files.selectAll}
          </button>
          <button type="button" className={styles.selectLink} onClick={() => setSelected([])}>
            {copy.files.clear}
          </button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={selectedVisible.length === 0}
            onClick={() => openMove(selectedVisible)}
          >
            <UseAnimIcon name="documents-folder" size={14} aria-hidden="true" />
            {copy.files.moveSelected}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={selectedVisible.length === 0}
            onClick={() => openHandOver(selectedVisible)}
          >
            <UseAnimIcon name="indicators-circle-user" size={14} aria-hidden="true" />
            {copy.files.handOverSelected}
          </Button>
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
            const statusLabel =
              file.status === "generating"
                ? `${copy.status.generating} ${file.progress}%`
                : copy.status[file.status];
            const menuOpenForFile = fileMenuId === file.id;
            const renaming = renamingId === file.id;

            const isSelected = selected.includes(file.id);
            return (
              <li key={file.id} data-open={menuOpenForFile || undefined}>
                <article
                  className={styles.fileCard}
                  data-open={menuOpenForFile || undefined}
                  data-selected={isSelected || undefined}
                  data-dragging={draggingId === file.id || undefined}
                  draggable={!selecting && !renaming}
                  onDragStart={(event) => {
                    if (selecting || renaming) {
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
                        onChange={() => toggleSelect(file.id)}
                        aria-label={name}
                      />
                      <span aria-hidden="true" />
                    </label>
                  ) : null}
                  <button
                    type="button"
                    className={styles.fileThumb}
                    data-kind={file.kind}
                    data-cover={file.cover ? "true" : undefined}
                    onClick={() => (selecting ? toggleSelect(file.id) : onOpen(file))}
                  >
                    <span className={styles.fileSheet} aria-hidden={file.cover ? true : undefined}>
                      {file.cover ? (
                        <img src={file.cover} alt="" className={styles.fileCover} />
                      ) : (
                        <>
                          <span className={styles.filePreview} data-kind={file.kind}>
                            <span className={styles.fileThumbIcon}>
                              <UseAnimIcon name={FILE_KIND_ICON[file.kind]} size={28} aria-hidden="true" />
                            </span>
                            {file.kind === "episode" ? (
                              <span className={styles.fileFilm} aria-hidden="true">
                                <i />
                                <i />
                                <i />
                              </span>
                            ) : null}
                            {file.kind === "canvas" ? (
                              <span className={styles.fileGridPreview} aria-hidden="true" />
                            ) : null}
                            {file.kind === "short" ? (
                              <span className={styles.fileClip} aria-hidden="true">
                                <i />
                              </span>
                            ) : null}
                            {file.kind === "script" ? (
                              <span className={styles.fileScript} aria-hidden="true">
                                <i />
                                <i />
                                <i />
                                <i />
                              </span>
                            ) : null}
                          </span>
                          <span className={styles.fileExt} data-kind={file.kind}>
                            {FILE_KIND_EXT[file.kind]}
                          </span>
                        </>
                      )}
                      <span className={styles.fileFold} aria-hidden="true" />
                      {file.status === "generating" ? (
                        <span className={styles.fileProgressTrack} aria-hidden="true">
                          <i style={{ width: `${file.progress}%` }} />
                        </span>
                      ) : null}
                    </span>
                    <span className={styles.fileStatus} data-status={file.status}>
                      <i aria-hidden="true" />
                      {statusLabel}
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
                        <button type="button" className={styles.fileName} onClick={() => onOpen(file)}>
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
                          onClick={() => setFileMenuId((id) => (id === file.id ? null : file.id))}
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
                              <MenuItem
                                icon="indicators-circle-user"
                                label={copy.files.handOver}
                                onClick={() => openHandOver([file.id])}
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
          if (id) openMove([id]);
        }}
      >
        <UseAnimIcon name="documents-folder" size={16} aria-hidden="true" />
        <span>{copy.files.dropHere}</span>
      </div>

      <HandOverDialog
        open={handIds != null}
        subject={
          handIds && handIds.length === 1
            ? `「${files.find((file) => file.id === handIds[0])?.name[lang] ?? ""}」`
            : copy.files.count(handIds?.length ?? 0)
        }
        members={transferTargetsOf(project)}
        lang={lang}
        onClose={() => setHandIds(null)}
        onPick={commitHandOver}
      />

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
