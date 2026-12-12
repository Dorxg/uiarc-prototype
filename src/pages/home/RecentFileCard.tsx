import { Link } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { FILE_KIND_ICON, type FileKind, type ProjectFile, type SpaceProject } from "@/pages/space/spaceData";
import styles from "./HomePage.module.css";

type Lang = "zh" | "en";

const COPY = {
  zh: {
    fileKinds: { episode: "剧集", canvas: "画布", short: "短视频", script: "剧本" } as Record<FileKind, string>,
    ago: (min: number) =>
      min < 1 ? "刚刚" : min < 60 ? `${min} 分钟前` : min < 1440 ? `${Math.floor(min / 60)} 小时前` : `${Math.floor(min / 1440)} 天前`,
  },
  en: {
    fileKinds: { episode: "Episode", canvas: "Canvas", short: "Short", script: "Script" } as Record<FileKind, string>,
    ago: (min: number) =>
      min < 1 ? "Just now" : min < 60 ? `${min} min ago` : min < 1440 ? `${Math.floor(min / 60)} h ago` : `${Math.floor(min / 1440)} d ago`,
  },
} as const;

/** Home「最近项目」rail: file card (cover + title + meta). */
export function RecentFileCard({
  project,
  file,
  lang,
}: {
  project: SpaceProject;
  file: ProjectFile;
  lang: Lang;
}) {
  const copy = COPY[lang];
  const href = `/space/${project.id}/files/${file.id}`;
  const name = file.name[lang];
  const kindLabel = copy.fileKinds[file.kind];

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
        </div>
        <span className={styles.actMeta}>
          {`${kindLabel} · ${project.name[lang]} · ${copy.ago(file.editedMin)}`}
        </span>
      </div>
    </div>
  );
}
