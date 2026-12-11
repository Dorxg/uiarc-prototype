import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Folder } from "@/components/ui/folder-component";
import { FILE_KIND_ICON, SPACE, folderTint, type FileKind, type SpaceProject } from "./spaceData";
import { addProjectFile, allProjectFiles, useExtraFiles } from "./spaceFileStore";
// Reuse the 项目资源 card styles so the home rail and the space page stay identical.
import styles from "./SpacePage.module.css";

type Lang = "zh" | "en";

const COPY = {
  zh: {
    fileKinds: { episode: "剧集", canvas: "画布", short: "短视频", script: "剧本" } as Record<FileKind, string>,
    noFiles: "还没有文件",
    fileCount: (n: number) => `${n} 个文件`,
    creditBadges: { 独立额度: "独立额度", 团队共享积分: "团队共享" },
    creditRemain: (n: string) => `剩余额度 ${n}`,
    ago: (min: number) =>
      min < 1 ? "刚刚" : min < 60 ? `${min} 分钟前` : min < 1440 ? `${Math.floor(min / 60)} 小时前` : `${Math.floor(min / 1440)} 天前`,
    open: "打开",
    more: (name: string) => `${name} 更多操作`,
    openProject: "打开项目",
    newFile: "新建文件",
    copyLink: "复制项目链接",
    copied: "已复制链接",
  },
  en: {
    fileKinds: { episode: "Episodes", canvas: "Canvas", short: "Shorts", script: "Script" } as Record<FileKind, string>,
    noFiles: "No files yet",
    fileCount: (n: number) => (n === 1 ? "1 file" : `${n} files`),
    creditBadges: { 独立额度: "Solo credits", 团队共享积分: "Team shared" },
    creditRemain: (n: string) => `${n} credits left`,
    ago: (min: number) =>
      min < 1 ? "Just now" : min < 60 ? `${min} min ago` : min < 1440 ? `${Math.floor(min / 60)} h ago` : `${Math.floor(min / 1440)} d ago`,
    open: "Open",
    more: (name: string) => `${name} actions`,
    openProject: "Open project",
    newFile: "New file",
    copyLink: "Copy project link",
    copied: "Link copied",
  },
} as const;

/** The same folder card as 项目资源 — pass `rail` on the home「最近项目」strip. */
export function ProjectFolderCard({
  project,
  lang,
  rail = false,
}: {
  project: SpaceProject;
  lang: Lang;
  /** Home acts rail: drop card chrome so height matches 近期上新 16:9 covers. */
  rail?: boolean;
}) {
  const copy = COPY[lang];
  const navigate = useNavigate();
  const extra = useExtraFiles();
  const files = allProjectFiles(project, extra);
  const mode = project.creditMode ?? "独立额度";
  const remain = project.creditRemaining ?? SPACE.points;
  const total = Math.max(project.creditTotal ?? SPACE.points, remain, 1);
  const name = project.name[lang];
  const href = `/space/${project.id}`;
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  function copyLink() {
    const url = `${window.location.origin}${href}`;
    const done = () => {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    };
    void navigator.clipboard?.writeText(url).then(done, done);
  }

  function createFile(kind: FileKind) {
    addProjectFile(project, kind);
    navigate(href);
  }

  return (
    <div className={rail ? `${styles.folderCard} ${styles.folderCardRail}` : styles.folderCard}>
      <div className={styles.folderStage} aria-label={`${copy.open}: ${name}`}>
        <div className={styles.folderFit}>
          <Folder
            size="sm"
            tint={folderTint(project.folderColor)}
            cover={project.cover}
            badge={<span className={styles.folderCreditBadge} data-mode={mode}>{copy.creditBadges[mode]}</span>}
            foot={
              <span className={styles.folderFileBadge}>{files.length > 0 ? copy.fileCount(files.length) : copy.noFiles}</span>
            }
            items={files.map((file) => ({
              title: file.name[lang],
              subtitle: copy.fileKinds[file.kind],
              icon: <UseAnimIcon name={FILE_KIND_ICON[file.kind]} size={16} hoverPlay={false} aria-hidden="true" />,
            }))}
            onActivate={() => {
              navigate(href);
            }}
          />
        </div>
      </div>
      <div className={styles.folderBody}>
        <div className={styles.cardTitleRow}>
          <Link className={styles.name} to={href} style={{ textDecoration: "none" }}>
            {name}
          </Link>
          <div className={styles.menuRoot}>
            <Menu>
              <MenuTrigger className={styles.iconBtn} aria-label={copy.more(name)}>
                <span className={styles.moreDots} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </MenuTrigger>
              <MenuContent className={styles.menuPopover} side="bottom" align="end" sideOffset={6}>
                <MenuItem value="open" className={styles.menuItem} onSelect={() => navigate(href)}>
                  <MenuItemIcon className={styles.menuIcon}>
                    <UseAnimIcon name="documents-folder" size={16} />
                  </MenuItemIcon>
                  {copy.openProject}
                </MenuItem>
                <MenuSub>
                  <MenuSubTrigger className={styles.menuItem}>
                    <MenuItemIcon className={styles.menuIcon}>
                      <UseAnimIcon name="indicators-plus" size={16} />
                    </MenuItemIcon>
                    {copy.newFile}
                    <span className={styles.menuChevron} aria-hidden="true">
                      <UseAnimIcon name="arrows-chevron-right" size={14} hoverPlay={false} />
                    </span>
                  </MenuSubTrigger>
                  <MenuSubContent className={styles.menuPopover} sideOffset={8}>
                    {(Object.keys(copy.fileKinds) as FileKind[]).map((kind) => (
                      <MenuItem key={kind} value={`new-${kind}`} className={styles.menuItem} onSelect={() => createFile(kind)}>
                        <MenuItemIcon className={styles.menuIcon}>
                          <UseAnimIcon name={FILE_KIND_ICON[kind]} size={16} />
                        </MenuItemIcon>
                        {copy.fileKinds[kind]}
                      </MenuItem>
                    ))}
                  </MenuSubContent>
                </MenuSub>
                <MenuSeparator className={styles.menuSep} />
                <MenuItem value="copy" className={styles.menuItem} onSelect={copyLink}>
                  <MenuItemIcon className={styles.menuIcon}>
                    <UseAnimIcon name="code-copy" size={16} />
                  </MenuItemIcon>
                  {copy.copyLink}
                </MenuItem>
              </MenuContent>
            </Menu>
          </div>
        </div>
        <div className={styles.folderMetaRow}>
          <p className={styles.creditRemain}>
            <span
              className={styles.creditPie}
              style={{ ["--credit-pct" as string]: `${Math.round((remain / total) * 100)}%` }}
              aria-hidden="true"
            />
            <span>{copy.creditRemain(remain.toLocaleString("en-US"))}</span>
          </p>
          <span className={styles.folderMetaWhen} role="status">
            {copied ? copy.copied : copy.ago(project.editedMin)}
          </span>
        </div>
      </div>
    </div>
  );
}
