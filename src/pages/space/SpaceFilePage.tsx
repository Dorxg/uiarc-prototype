import type { CSSProperties } from "react";
import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { useLocale } from "@/i18n/LocaleProvider";
import { FILE_KIND_ICON, PROJECTS_SEED, type FileKind, type ProjectFile, type SpaceProject, type SpaceStatus } from "./spaceData";
import {
  CANVAS_LINKS,
  CANVAS_NODES,
  SCRIPT_SCENES,
  creditsOf,
  shotsOf,
  versionsOf,
  type CanvasNode,
} from "./spaceFileData";
import { allProjectFiles, moveProjectFiles, useExtraFiles } from "./spaceFileStore";
import { MoveFileDialog } from "./MoveFileDialog";
import projectStyles from "./SpaceProjectPage.module.css";
import styles from "./SpaceFilePage.module.css";
import { findStoredProject } from "./spaceProjectStore";
import { findSeedTeamProject } from "./teamSpace";

const COPY = {
  zh: {
    notFoundTitle: "找不到这个文件",
    notFoundDesc: "它可能已被移除，或者链接不正确。",
    kinds: { episode: "剧集", canvas: "画布", short: "短视频", script: "剧本" } as Record<FileKind, string>,
    status: { draft: "草稿", generating: "生成中", done: "已完成" } as Record<SpaceStatus, string>,
    ago: (min: number) => {
      if (min < 1) return "刚刚";
      if (min < 60) return `${min} 分钟前`;
      if (min < 60 * 24) return `${Math.floor(min / 60)} 小时前`;
      return `${Math.floor(min / 60 / 24)} 天前`;
    },
    share: "分享",
    edit: "继续编辑",
    move: "移动文件",
    tipShare: "已复制分享链接（原型）",
    tipEdit: (name: string) => `打开「${name}」编辑器（原型）`,
    tipMoved: (name: string, project: string) => `已将「${name}」移动到「${project}」`,
    movedDesc: "可以撤销这次移动，或直接打开它的新位置。",
    undo: "撤销移动",
    goThere: "打开文件",
    details: "详情",
    labels: { kind: "类型", status: "状态", edited: "最近编辑", project: "所属项目", credits: "消耗积分" },
    others: "同项目其他文件",
    shots: { title: "镜头", head: { n: "镜头", text: "画面描述", sec: "时长" }, unit: "秒", total: (n: number, s: number) => `共 ${n} 个镜头 · ${s} 秒` },
    play: "播放预览",
    short: { spec: "规格", ratio: "画幅", length: "时长", res: "分辨率", ratioValue: "9:16 竖屏", lengthValue: "15 秒", resValue: "1080p", versions: "版本记录", current: "当前" },
    canvas: { title: "节点图", nodes: (n: number) => `${n} 个节点`, kinds: { script: "剧本", character: "角色", scene: "场景", image: "图像", video: "视频" } as Record<CanvasNode["kind"], string> },
    script: { title: "剧本正文", outline: "场次", scenes: (n: number) => `${n} 场` },
  },
  en: {
    notFoundTitle: "File not found",
    notFoundDesc: "It may have been removed, or the link is wrong.",
    kinds: { episode: "Episodes", canvas: "Canvas", short: "Shorts", script: "Script" } as Record<FileKind, string>,
    status: { draft: "Draft", generating: "Generating", done: "Done" } as Record<SpaceStatus, string>,
    ago: (min: number) => {
      if (min < 1) return "Just now";
      if (min < 60) return `${min} min ago`;
      if (min < 60 * 24) return `${Math.floor(min / 60)} h ago`;
      return `${Math.floor(min / 60 / 24)} d ago`;
    },
    share: "Share",
    edit: "Continue editing",
    move: "Move file",
    tipShare: "Share link copied (prototype)",
    tipEdit: (name: string) => `Opening “${name}” in the editor (prototype)`,
    tipMoved: (name: string, project: string) => `Moved “${name}” to “${project}”`,
    movedDesc: "You can undo the move, or open the file in its new place.",
    undo: "Undo move",
    goThere: "Open file",
    details: "Details",
    labels: { kind: "Type", status: "Status", edited: "Last edited", project: "Project", credits: "Credits used" },
    others: "Other files in this project",
    shots: { title: "Shots", head: { n: "Shot", text: "Description", sec: "Length" }, unit: "s", total: (n: number, s: number) => `${n} shots · ${s} s` },
    play: "Play preview",
    short: { spec: "Specs", ratio: "Ratio", length: "Length", res: "Resolution", ratioValue: "9:16 vertical", lengthValue: "15 s", resValue: "1080p", versions: "Versions", current: "Current" },
    canvas: { title: "Node graph", nodes: (n: number) => `${n} nodes`, kinds: { script: "Script", character: "Character", scene: "Scene", image: "Image", video: "Video" } as Record<CanvasNode["kind"], string> },
    script: { title: "Script", outline: "Scenes", scenes: (n: number) => `${n}` },
  },
};

type Copy = (typeof COPY)["zh"];
type Lang = "zh" | "en";

const NODE_ICON: Record<CanvasNode["kind"], string> = {
  script: "documents-file-text",
  character: "indicators-circle-user",
  scene: "playback-image",
  image: "layouts-layers-2",
  video: "playback-video",
};

export function SpaceFilePage() {
  const { locale } = useLocale();
  const lang: Lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];
  const navigate = useNavigate();
  const { projectId, fileId } = useParams();
  const location = useLocation();
  const [moveOpen, setMoveOpen] = useState(false);
  const [movedInfo, setMovedInfo] = useState<null | {
    name: string;
    target: SpaceProject;
    movedId: string;
    undo: () => void;
  }>(null);

  const fromState = (location.state as { project?: SpaceProject } | null)?.project;
  const project = fromState ?? PROJECTS_SEED.find((item) => item.id === projectId) ??
    findStoredProject(projectId ?? "") ??
    findSeedTeamProject(projectId ?? "");
  const extra = useExtraFiles();
  const files = project ? allProjectFiles(project, extra) : [];
  const file = files.find((item) => item.id === fileId);

  function toProject() {
    navigate(project ? `/space/${project.id}` : "/space", { state: project ? { project } : undefined });
  }

  const back = (
    <Button type="button" variant="secondary" size="sm" onClick={toProject}>
      <UseAnimIcon name="arrows-chevron-left" size={14} aria-hidden="true" />
      {project ? project.name[lang] : lang === "zh" ? "我的空间" : "My space"}
    </Button>
  );

  if (movedInfo) {
    const { name: movedName, target, movedId, undo } = movedInfo;
    return (
      <div className={projectStyles.page}>
        <div className={projectStyles.topbar}>{back}</div>
        <EmptyState
          title={copy.tipMoved(movedName, target.name[lang])}
          description={copy.movedDesc}
          icon={<UseAnimIcon name="documents-folder" size={28} aria-hidden="true" />}
          action={
            <div className={styles.topActions}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  undo();
                  setMovedInfo(null);
                }}
              >
                {copy.undo}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => navigate(`/space/${target.id}/files/${movedId}`, { state: { project: target } })}
              >
                {copy.goThere}
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  if (!project || !file) {
    return (
      <div className={projectStyles.page}>
        <div className={projectStyles.topbar}>{back}</div>
        <EmptyState
          title={copy.notFoundTitle}
          description={copy.notFoundDesc}
          icon={<UseAnimIcon name="documents-folder" size={28} aria-hidden="true" />}
        />
      </div>
    );
  }

  const currentProject = project;
  const currentFile = file;
  const name = currentFile.name[lang];
  const statusLabel =
    currentFile.status === "generating"
      ? `${copy.status.generating} ${currentFile.progress}%`
      : copy.status[currentFile.status];

  function commitMove(target: SpaceProject) {
    setMoveOpen(false);
    const result = moveProjectFiles(currentProject, target, [currentFile.id]);
    if (!result) return;
    setMovedInfo({ name, target, movedId: result.moved[0].id, undo: result.undo });
  }

  return (
    <div className={projectStyles.page}>
      <div className={projectStyles.topbar}>
        {back}
        <div className={styles.topActions}>
          <Button type="button" variant="secondary" size="sm" onClick={() => setMoveOpen(true)}>
            <UseAnimIcon name="documents-folder" size={14} aria-hidden="true" />
            {copy.move}
          </Button>
        </div>
      </div>

      <header className={projectStyles.titleBar}>
        <span className={projectStyles.folderIcon} aria-hidden="true">
          <UseAnimIcon name={FILE_KIND_ICON[file.kind]} size={18} aria-hidden="true" />
        </span>
        <div className={projectStyles.titleMain}>
          <h1 className={projectStyles.title}>
            {name}
            <span className={projectStyles.kindTag}>{copy.kinds[file.kind]}</span>
          </h1>
          <p className={projectStyles.subMeta}>
            <span>
              {copy.labels.edited} {copy.ago(file.editedMin)}
            </span>
            <span aria-hidden="true">·</span>
            <span className={projectStyles.status} data-status={file.status}>
              <i aria-hidden="true" />
              {statusLabel}
            </span>
          </p>
        </div>
      </header>

      <div className={projectStyles.body}>
        <div className={styles.main}>
          {file.kind === "episode" ? <EpisodeView file={file} project={project} lang={lang} copy={copy} /> : null}
          {file.kind === "short" ? <ShortView file={file} project={project} lang={lang} copy={copy} /> : null}
          {file.kind === "canvas" ? <CanvasView lang={lang} copy={copy} /> : null}
          {file.kind === "script" ? <ScriptView lang={lang} copy={copy} /> : null}
        </div>

        <aside className={projectStyles.aside} aria-label={copy.details}>
          <h2 className={projectStyles.asideTitle}>{copy.details}</h2>
          <dl className={projectStyles.facts}>
            <div>
              <dt>{copy.labels.kind}</dt>
              <dd>{copy.kinds[file.kind]}</dd>
            </div>
            <div>
              <dt>{copy.labels.status}</dt>
              <dd>{statusLabel}</dd>
            </div>
            <div>
              <dt>{copy.labels.edited}</dt>
              <dd>{copy.ago(file.editedMin)}</dd>
            </div>
            <div>
              <dt>{copy.labels.project}</dt>
              <dd>{project.name[lang]}</dd>
            </div>
            <div>
              <dt>{copy.labels.credits}</dt>
              <dd>{creditsOf(file).toLocaleString("en-US")}</dd>
            </div>
          </dl>

          <h2 className={projectStyles.asideTitle}>{copy.others}</h2>
          <ul className={styles.siblings}>
            {files
              .filter((item) => item.id !== file.id)
              .map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={styles.sibling}
                    onClick={() => navigate(`/space/${project.id}/files/${item.id}`, { state: { project } })}
                  >
                    <UseAnimIcon name={FILE_KIND_ICON[item.kind]} size={14} aria-hidden="true" />
                    <span>{item.name[lang]}</span>
                    <em>{copy.kinds[item.kind]}</em>
                  </button>
                </li>
              ))}
          </ul>
        </aside>
      </div>

      <MoveFileDialog
        open={moveOpen}
        currentProjectId={project.id}
        subject={`「${name}」`}
        lang={lang}
        onClose={() => setMoveOpen(false)}
        onPick={commitMove}
      />
    </div>
  );
}

function Player({ file, project, ratio, label, copy }: { file: ProjectFile; project: SpaceProject; ratio: "wide" | "tall"; label: string; copy: Copy }) {
  return (
    <div className={styles.player} data-ratio={ratio} style={{ "--h": project.hue } as CSSProperties}>
      <button type="button" className={styles.playBtn} aria-label={copy.play}>
        <i aria-hidden="true" />
      </button>
      <span className={styles.playLabel}>{label}</span>
      {file.status === "generating" ? <i className={styles.playProgress} style={{ width: `${file.progress}%` }} /> : null}
    </div>
  );
}

function EpisodeView({ file, project, lang, copy }: { file: ProjectFile; project: SpaceProject; lang: Lang; copy: Copy }) {
  const shots = shotsOf(file);
  const total = shots.reduce((sum, shot) => sum + shot.sec, 0);
  return (
    <>
      <Player file={file} project={project} ratio="wide" label={file.name[lang]} copy={copy} />
      <section aria-label={copy.shots.title} className={styles.block}>
        <div className={styles.blockHead}>
          <h2 className={styles.blockTitle}>{copy.shots.title}</h2>
          <p className={styles.blockMeta}>{copy.shots.total(shots.length, total)}</p>
        </div>
        <ol className={styles.shots}>
          {shots.map((shot) => (
            <li key={shot.n} className={styles.shot}>
              <span className={styles.shotThumb} style={{ "--h": project.hue + shot.n * 14 } as CSSProperties} aria-hidden="true" />
              <span className={styles.shotNo}>
                {copy.shots.head.n} {String(shot.n).padStart(2, "0")}
              </span>
              <span className={styles.shotText}>{shot.text[lang]}</span>
              <span className={styles.shotSec}>
                {shot.sec} {copy.shots.unit}
              </span>
              <span className={styles.shotStatus} data-status={shot.status}>
                <i aria-hidden="true" />
                {copy.status[shot.status]}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function ShortView({ file, project, lang, copy }: { file: ProjectFile; project: SpaceProject; lang: Lang; copy: Copy }) {
  const versions = versionsOf(file);
  return (
    <div className={styles.shortGrid}>
      <Player file={file} project={project} ratio="tall" label={file.name[lang]} copy={copy} />
      <div className={styles.shortSide}>
        <section className={styles.block} aria-label={copy.short.spec}>
          <h2 className={styles.blockTitle}>{copy.short.spec}</h2>
          <dl className={projectStyles.facts}>
            <div>
              <dt>{copy.short.ratio}</dt>
              <dd>{copy.short.ratioValue}</dd>
            </div>
            <div>
              <dt>{copy.short.length}</dt>
              <dd>{copy.short.lengthValue}</dd>
            </div>
            <div>
              <dt>{copy.short.res}</dt>
              <dd>{copy.short.resValue}</dd>
            </div>
          </dl>
        </section>
        <section className={styles.block} aria-label={copy.short.versions}>
          <h2 className={styles.blockTitle}>{copy.short.versions}</h2>
          <ul className={styles.versions}>
            {versions.map((version, index) => (
              <li key={version.id} className={styles.version}>
                <b>{version.label}</b>
                <span>{version.note[lang]}</span>
                <em>{index === 0 ? copy.short.current : copy.ago(version.minutesAgo)}</em>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function CanvasView({ lang, copy }: { lang: Lang; copy: Copy }) {
  const byId = new Map(CANVAS_NODES.map((node) => [node.id, node]));
  return (
    <section className={styles.block} aria-label={copy.canvas.title}>
      <div className={styles.blockHead}>
        <h2 className={styles.blockTitle}>{copy.canvas.title}</h2>
        <p className={styles.blockMeta}>{copy.canvas.nodes(CANVAS_NODES.length)}</p>
      </div>
      <div className={styles.canvas}>
        <svg className={styles.links} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {CANVAS_LINKS.map(([from, to]) => {
            const a = byId.get(from);
            const b = byId.get(to);
            if (!a || !b) return null;
            const x1 = a.x + 24;
            const y1 = a.y + 13;
            const x2 = b.x;
            const y2 = b.y + 13;
            const mid = (x1 + x2) / 2;
            return <path key={`${from}-${to}`} d={`M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`} />;
          })}
        </svg>
        {CANVAS_NODES.map((node) => (
          <div key={node.id} className={styles.node} data-kind={node.kind} style={{ left: `${node.x}%`, top: `${node.y}%` }}>
            <span className={styles.nodeIcon} aria-hidden="true">
              <UseAnimIcon name={NODE_ICON[node.kind]} size={14} aria-hidden="true" />
            </span>
            <span className={styles.nodeBody}>
              <b>{node.title[lang]}</b>
              <em>{copy.canvas.kinds[node.kind]}</em>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ScriptView({ lang, copy }: { lang: Lang; copy: Copy }) {
  return (
    <section className={styles.scriptWrap} aria-label={copy.script.title}>
      <nav className={styles.outline} aria-label={copy.script.outline}>
        <h2 className={styles.blockTitle}>
          {copy.script.outline} <em>{copy.script.scenes(SCRIPT_SCENES.length)}</em>
        </h2>
        <ol>
          {SCRIPT_SCENES.map((scene, index) => (
            <li key={index}>
              <a href={`#scene-${index + 1}`}>{scene.heading[lang]}</a>
            </li>
          ))}
        </ol>
      </nav>
      <article className={styles.script}>
        {SCRIPT_SCENES.map((scene, index) => (
          <section key={index} id={`scene-${index + 1}`} className={styles.scene}>
            <h3 className={styles.sceneHeading}>{scene.heading[lang]}</h3>
            <p className={styles.sceneAction}>{scene.action[lang]}</p>
            {scene.lines.map((line, i) => (
              <p key={i} className={styles.line}>
                <b>{line.who[lang]}</b>
                <span>{line.text[lang]}</span>
              </p>
            ))}
          </section>
        ))}
      </article>
    </section>
  );
}
