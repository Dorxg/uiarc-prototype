import { WorkspaceSwitcher } from "@/layout/WorkspaceSwitcher";
import { useState } from "react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Checkbox } from "@/components/liquid-glass/controls/Checkbox";
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerSubmit,
} from "@/components/composer/composer";
import { useWorkspace } from "@/pages/space/useWorkspace";
import { Chip, PaletteIcon } from "./ComposerChip";
import styles from "./FilmComposer.module.css";

type Lang = "zh" | "en";
export type FilmKind = "drama" | "commentary";

export type FilmDraft = {
  kind: FilmKind;
  name: string;
  script: string;
  projectId: string;
  market: string;
  category: string;
  style: string;
  videoRatio: string;
  sceneRatio: string;
  quality: string;
  optimizeScript: boolean;
};

const CATEGORIES = {
  zh: ["都市豪门", "古装古风", "重生复仇", "虐恋情仇", "逆袭爽剧", "玄幻修仙", "悬疑推理", "科幻奇幻"],
  en: ["Urban elite", "Period drama", "Rebirth & revenge", "Romance", "Underdog rise", "Fantasy", "Mystery", "Sci-fi"],
};
const MARKETS = [
  { id: "domestic", zh: "国内", en: "China" },
  { id: "overseas", zh: "海外", en: "Overseas" },
];
const STYLES = {
  zh: ["3D CG 动画高清", "写实电影", "国风水墨", "日系动漫", "3D 国漫", "赛博朋克", "美式漫画"],
  en: ["3D CG animation HD", "Cinematic realism", "Ink painting", "Anime", "3D animation", "Cyberpunk", "Comic"],
};
const VIDEO_RATIOS = ["9:16", "16:9", "1:1", "3:4"];
const SCENE_RATIOS = ["16:9", "9:16", "1:1", "4:3"];
const QUALITIES = [
  { id: "1K", points: 5 },
  { id: "2K", points: 9 },
  { id: "4K", points: 17 },
];

const COPY = {
  zh: {
    kinds: { drama: "短剧", commentary: "解说剧" } as Record<FilmKind, string>,
    kindsAria: "创作类型",
    name: "文件名称",
    namePlaceholder: "文件名称（选填）",
    placeholder: {
      drama: "让故事变成好剧：粘贴剧本，或写下你的创意…（支持 TXT / PDF / DOC / DOCX，30 万字以内）",
      commentary: "小说一键变解说剧：粘贴小说片段或写下大意…",
    } as Record<FilmKind, string>,
    project: "选择项目",
    market: "市场",
    category: "分类",
    style: "风格库",
    videoRatio: "视频比例",
    sceneRatio: "场景比例",
    quality: "生图质量",
    perImage: "积分/张",
    optimize: "优化剧本格式",
    optimizeTip: "自动整理剧本的场次、人物与对白格式，提高分镜解析的准确度",
    submit: "立即创作",
    untitledProject: "未命名项目",
    any: "不限",
  },
  en: {
    kinds: { drama: "Short drama", commentary: "Commentary" } as Record<FilmKind, string>,
    kindsAria: "Creation type",
    name: "File name",
    namePlaceholder: "File name (optional)",
    placeholder: {
      drama: "Turn a story into a show: paste a script or describe your idea… (TXT / PDF / DOC / DOCX, up to 300k characters)",
      commentary: "Turn a novel into a commentary video: paste an excerpt or the gist…",
    } as Record<FilmKind, string>,
    project: "Project",
    market: "Market",
    category: "Category",
    style: "Style library",
    videoRatio: "Video ratio",
    sceneRatio: "Scene ratio",
    quality: "Image quality",
    perImage: "pts / image",
    optimize: "Optimize script format",
    optimizeTip: "Tidies scenes, characters and dialogue so storyboards are parsed more accurately",
    submit: "Create",
    untitledProject: "Untitled project",
    any: "Any",
  },
};

function RatioIcon({ landscape }: { landscape: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      {landscape ? (
        <rect x="1.5" y="3.5" width="11" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.3" />
      ) : (
        <rect x="3.5" y="1.5" width="7" height="11" rx="1.6" stroke="currentColor" strokeWidth="1.3" />
      )}
    </svg>
  );
}

/**
 * The 影视 create panel: a chat-style composer (script / idea input) with the new-file
 * options as chips in the action row. Replaces the old two-card CTA + dialog.
 */
export function FilmComposer({
  lang,
  onSubmit,
}: {
  lang: Lang;
  onSubmit: (draft: FilmDraft) => void;
}) {
  const copy = COPY[lang];
  const workspace = useWorkspace();
  const projects = workspace.projects;
  const projectId = workspace.activeProject?.id ?? projects[0]?.id ?? "";
  const [draft, setDraft] = useState<Omit<FilmDraft, "script">>({
    kind: "drama",
    name: "",
    projectId: "",
    market: MARKETS[0].id,
    category: "",
    style: "",
    videoRatio: "9:16",
    sceneRatio: "16:9",
    quality: "4K",
    optimizeScript: true,
  });
  const [script, setScript] = useState("");
  const patch = (next: Partial<typeof draft>) => setDraft((current) => ({ ...current, ...next }));
  const quality = QUALITIES.find((item) => item.id === draft.quality) ?? QUALITIES[2];

  return (
    <Composer
      className={styles.composer}
      value={script}
      onValueChange={setScript}
      allowEmpty
      submitOnEnter={false}
      onSubmit={(text) => onSubmit({ ...draft, projectId, script: text })}
    >
      <div className={styles.top}>
        <SegmentedControl
          label={copy.kindsAria}
          size="sm"
          value={draft.kind}
          onValueChange={(next) => patch({ kind: next as FilmKind })}
          options={(["drama", "commentary"] as const).map((item) => ({ value: item, label: copy.kinds[item] }))}
        />
        <WorkspaceSwitcher mode="project" compact />
      </div>

      <ComposerInput aria-label={copy.placeholder[draft.kind]} placeholder={copy.placeholder[draft.kind]} />

      <ComposerActions>
        <ComposerActionGroup>
          <Chip
            label={copy.market}
            value={draft.market}
            onChange={(market) => patch({ market })}
            options={MARKETS.map((item) => ({ value: item.id, label: item[lang] }))}
          />

          <Chip
            label={copy.category}
            value={draft.category}
            empty={!draft.category}
            display={draft.category || copy.category}
            onChange={(category) => patch({ category })}
            options={[{ value: "", label: copy.any }, ...CATEGORIES[lang].map((item) => ({ value: item, label: item }))]}
          />

          <Chip
            label={copy.style}
            value={draft.style}
            empty={!draft.style}
            display={draft.style || copy.style}
            onChange={(style) => patch({ style })}
            icon={<PaletteIcon />}
            options={[{ value: "", label: copy.any }, ...STYLES[lang].map((item) => ({ value: item, label: item }))]}
          />

          <Chip
            label={copy.videoRatio}
            value={draft.videoRatio}
            onChange={(videoRatio) => patch({ videoRatio })}
            icon={<RatioIcon landscape={false} />}
            options={VIDEO_RATIOS.map((item) => ({ value: item, label: item }))}
          />

          <Chip
            label={copy.sceneRatio}
            value={draft.sceneRatio}
            onChange={(sceneRatio) => patch({ sceneRatio })}
            icon={<RatioIcon landscape />}
            options={SCENE_RATIOS.map((item) => ({ value: item, label: item }))}
          />

          <Chip
            label={copy.quality}
            value={draft.quality}
            onChange={(next) => patch({ quality: next })}
            extra={`${quality.points} ${copy.perImage}`}
            options={QUALITIES.map((item) => ({
              value: item.id,
              label: item.id,
              hint: `${item.points} ${copy.perImage}`,
            }))}
          />

          <span className={styles.toggle} title={copy.optimizeTip}>
            <Checkbox
              size="sm"
              label={copy.optimize}
              checked={draft.optimizeScript}
              onChange={(optimizeScript) => patch({ optimizeScript })}
            />
          </span>
        </ComposerActionGroup>

        <ComposerActionGroup align="end">
          <ComposerSubmit aria-label={copy.submit} title={`${copy.submit} · ✨1`} className={styles.send}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 13V3.5M3.8 7.6 8 3.4l4.2 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ComposerSubmit>
        </ComposerActionGroup>
      </ComposerActions>
    </Composer>
  );
}
