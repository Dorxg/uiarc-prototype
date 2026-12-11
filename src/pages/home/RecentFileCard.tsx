import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { FILE_KIND_ICON, type FileKind, type ProjectFile, type SpaceProject } from "@/pages/space/spaceData";
import { deleteProjectFile, renameProjectFile } from "@/pages/space/spaceFileStore";
import styles from "./HomePage.module.css";

type Lang = "zh" | "en";

const COPY = {
  zh: {
    fileKinds: { episode: "剧集", canvas: "画布", short: "短视频", script: "剧本" } as Record<FileKind, string>,
    more: (name: string) => `${name} 快捷操作`,
    open: "打开文件",
    openProject: "打开项目",
    copyLink: "复制链接",
    copied: "已复制链接",
    rename: "重命名",
    renamePrompt: "文件名称",
    renameEmpty: "名称不能为空",
    deleted: (name: string) => `已删除「${name}」`,
    delete: "删除",
    ago: (min: number) =>
      min < 1 ? "刚刚" : min < 60 ? `${min} 分钟前` : min < 1440 ? `${Math.floor(min / 60)} 小时前` : `${Math.floor(min / 1440)} 天前`,
  },
  en: {
    fileKinds: { episode: "Episode", canvas: "Canvas", short: "Short", script: "Script" } as Record<FileKind, string>,
    more: (name: string) => `${name} actions`,
    open: "Open file",
    openProject: "Open project",
    copyLink: "Copy link",
    copied: "Link copied",
    rename: "Rename",
    renamePrompt: "File name",
    renameEmpty: "Name can't be empty",
    deleted: (name: string) => `Deleted “${name}”`,
    delete: "Delete",
    ago: (min: number) =>
      min < 1 ? "Just now" : min < 60 ? `${min} min ago` : min < 1440 ? `${Math.floor(min / 60)} h ago` : `${Math.floor(min / 1440)} d ago`,
  },
} as const;

/** Home「最近项目」rail: file card with hover quick actions. */
export function RecentFileCard({
  project,
  file,
  lang,
  onTip,
}: {
  project: SpaceProject;
  file: ProjectFile;
  lang: Lang;
  onTip?: (message: string) => void;
}) {
  const copy = COPY[lang];
  const navigate = useNavigate();
  const href = `/space/${project.id}/files/${file.id}`;
  const projectHref = `/space/${project.id}`;
  const name = file.name[lang];
  const kindLabel = copy.fileKinds[file.kind];
  const [status, setStatus] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  function tip(message: string) {
    onTip?.(message);
    setStatus(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(null), 1600);
  }

  function copyLink() {
    const url = `${window.location.origin}${href}`;
    void navigator.clipboard?.writeText(url).then(
      () => tip(copy.copied),
      () => tip(copy.copied),
    );
  }

  function rename() {
    const next = window.prompt(copy.renamePrompt, name)?.trim();
    if (next == null) return;
    if (!next) {
      tip(copy.renameEmpty);
      return;
    }
    renameProjectFile(project, file.id, { ...file.name, [lang]: next.slice(0, 40) });
  }

  function remove() {
    if (!deleteProjectFile(project, file.id)) return;
    tip(copy.deleted(name));
  }

  return (
    <div className={`${styles.act} ${styles.actFileCard}`}>
      <Link className={styles.actMediaLink} to={href} state={{ project }}>
        <span
          className={`${styles.actMedia} ${file.cover ? styles.actFileCover : styles.actFileMedia}`}
          data-kind={file.kind}
        >
          {file.cover ? (
            <img src={file.cover} alt="" loading="lazy" />
          ) : (
            <span className={styles.actFileKind}>
              <UseAnimIcon name={FILE_KIND_ICON[file.kind]} size={28} aria-hidden="true" />
              <span>{kindLabel}</span>
            </span>
          )}
          <span className={styles.actArrow} aria-hidden="true">
            <UseAnimIcon name="arrows-arrow-up-right" size={14} hoverPlay={false} aria-hidden="true" />
          </span>
        </span>
      </Link>

      <div className={styles.actBody}>
        <div className={styles.actFileTitleRow}>
          <Link className={styles.actFileName} to={href} state={{ project }}>
            {name}
          </Link>
          <Menu>
            <MenuTrigger className={styles.actFileMore} aria-label={copy.more(name)}>
              <span className={styles.actFileMoreDots} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </MenuTrigger>
            <MenuContent className={styles.actFileMenu} side="bottom" align="end" sideOffset={6}>
              <MenuItem value="open" className={styles.actFileMenuItem} onSelect={() => navigate(href, { state: { project } })}>
                <MenuItemIcon className={styles.actFileMenuIcon}>
                  <UseAnimIcon name="arrows-arrow-up-right" size={16} />
                </MenuItemIcon>
                {copy.open}
              </MenuItem>
              <MenuItem value="project" className={styles.actFileMenuItem} onSelect={() => navigate(projectHref)}>
                <MenuItemIcon className={styles.actFileMenuIcon}>
                  <UseAnimIcon name="documents-folder" size={16} />
                </MenuItemIcon>
                {copy.openProject}
              </MenuItem>
              <MenuItem value="copy" className={styles.actFileMenuItem} onSelect={copyLink}>
                <MenuItemIcon className={styles.actFileMenuIcon}>
                  <UseAnimIcon name="code-copy" size={16} />
                </MenuItemIcon>
                {copy.copyLink}
              </MenuItem>
              <MenuItem value="rename" className={styles.actFileMenuItem} onSelect={rename}>
                <MenuItemIcon className={styles.actFileMenuIcon}>
                  <UseAnimIcon name="documents-file-pen-line" size={16} />
                </MenuItemIcon>
                {copy.rename}
              </MenuItem>
              <MenuSeparator className={styles.actFileMenuSep} />
              <MenuItem value="delete" className={`${styles.actFileMenuItem} ${styles.actFileMenuDanger}`} onSelect={remove}>
                <MenuItemIcon className={styles.actFileMenuIcon}>
                  <UseAnimIcon name="documents-trash" size={16} />
                </MenuItemIcon>
                {copy.delete}
              </MenuItem>
            </MenuContent>
          </Menu>
        </div>
        <span className={styles.actMeta} role="status">
          {status ?? `${kindLabel} · ${project.name[lang]} · ${copy.ago(file.editedMin)}`}
        </span>
      </div>
    </div>
  );
}
