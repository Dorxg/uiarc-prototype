import { useState } from "react";
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerSubmit,
} from "@/components/composer/composer";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import { useWorkspace } from "@/pages/space/useWorkspace";
import { Chip, PaletteIcon } from "./ComposerChip";
import styles from "./VideoComposer.module.css";

type Lang = "zh" | "en";

export type VideoDraft = {
  prompt: string;
  projectId: string;
  skill: string;
  style: string;
  mode: string;
  model: string;
  pref: string;
  canvas: boolean;
};

const SKILLS = {
  zh: ["爆款复刻", "声漫剧场", "图片成片", "热门 Skill"],
  en: ["Viral remake", "Audio-comic", "Images to video", "Trending skill"],
};
const STYLES = {
  zh: ["写实电影", "国风水墨", "日系动漫", "3D 国漫", "赛博朋克", "美式漫画"],
  en: ["Cinematic realism", "Ink painting", "Anime", "3D animation", "Cyberpunk", "Comic"],
};

const MODELS = ["Seedance 2.0", "Veo 3.1", "Kling 2.5 Turbo", "Wan 2.5"];
const PREFS = {
  zh: ["画质优先", "速度优先", "成本优先"],
  en: ["Quality first", "Speed first", "Cost first"],
};

const COPY = {
  zh: {
    placeholder: "创作前可以让助手先联网搜下最新热点，选题不落伍",
    manual: "产品手册",
    upload: "上传素材",
    mention: "引用资产",
    auto: "智能匹配模型",
    pref: "创作偏好",
    canvas: "画布",
    canvasTip: "开启后，在无限画布里生成并串联所有节点",
    skill: "技能",
    style: "风格",
    project: "选择项目",
    mode: "创作模式",
    modes: { agent: "Agent 模式", quick: "快速模式" },
    any: "不限",
    send: "开始创作",
    untitledProject: "未命名项目",
  },
  en: {
    placeholder: "Let the assistant search the latest trends first, so your topic never falls behind",
    manual: "User guide",
    upload: "Upload assets",
    mention: "Reference assets",
    auto: "Auto-match model",
    pref: "Preferences",
    canvas: "Canvas",
    canvasTip: "Generate and link every node on the infinite canvas",
    skill: "Skill",
    style: "Style",
    project: "Project",
    mode: "Mode",
    modes: { agent: "Agent mode", quick: "Quick mode" },
    any: "Any",
    send: "Start creating",
    untitledProject: "Untitled project",
  },
};

function BotIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2.5" y="5" width="11" height="7.5" rx="2.2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 5V2.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="5.9" cy="8.7" r=".9" fill="currentColor" />
      <circle cx="10.1" cy="8.7" r=".9" fill="currentColor" />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="m8 2 5.5 3L8 8 2.5 5 8 2Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="m2.5 8 5.5 3 5.5-3M2.5 11l5.5 3 5.5-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SkillIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 2.5h9a1 1 0 0 1 1 1V10a1 1 0 0 1-1 1H9l-2.6 2.5V11H3.5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M5.8 7.4c.6.6 1.4.9 2.2.9s1.6-.3 2.2-.9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The 短视频 create panel: a chat-style prompt box (skill / style up front, project and mode on the
 * right) that matches the production "one line in, short video out" flow.
 */
export function VideoComposer({ lang, onSubmit }: { lang: Lang; onSubmit: (draft: VideoDraft) => void }) {
  const copy = COPY[lang];
  const workspace = useWorkspace();
  const projects = workspace.projects;
  const projectId = workspace.activeProject?.id ?? projects[0]?.id ?? "";
  const [draft, setDraft] = useState<Omit<VideoDraft, "prompt">>({
    projectId: "",
    skill: "",
    style: "",
    mode: "agent",
    model: "",
    pref: "",
    canvas: false,
  });
  const [prompt, setPrompt] = useState("");
  const patch = (next: Partial<typeof draft>) => setDraft((current) => ({ ...current, ...next }));

  return (
    <Composer
      className={styles.composer}
      value={prompt}
      onValueChange={setPrompt}
      onSubmit={(text) => onSubmit({ ...draft, projectId, prompt: text.trim() })}
    >
      <div className={styles.field}>
        <ComposerInput aria-label={copy.placeholder} />
        {prompt ? null : (
          <p className={styles.hint}>
            <span>{copy.placeholder}</span>
            <a className={styles.hintLink} href="#manual" onClick={(event) => event.preventDefault()}>
              {copy.manual} ↗
            </a>
          </p>
        )}
      </div>

      <ComposerActions>
        <ComposerActionGroup>
          <button type="button" className={styles.plus} aria-label={copy.upload} title={copy.upload}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            className={styles.plus}
            aria-label={copy.mention}
            title={copy.mention}
            onClick={() => setPrompt((current) => `${current}@`)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="2.4" stroke="currentColor" strokeWidth="1.3" />
              <path d="M10.4 8v1.1a1.6 1.6 0 0 0 3.2 0V8A5.6 5.6 0 1 0 8 13.6c1 0 1.9-.3 2.7-.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </button>
          <Chip
            label={copy.mode}
            value={draft.mode}
            icon={<BotIcon />}
            onChange={(mode) => patch({ mode })}
            options={[
              { value: "agent", label: copy.modes.agent },
              { value: "quick", label: copy.modes.quick },
            ]}
          />
        </ComposerActionGroup>

        <ComposerActionGroup>
          <Chip
            label={copy.skill}
            value={draft.skill}
            empty={!draft.skill}
            display={draft.skill || copy.skill}
            icon={<SkillIcon />}
            onChange={(skill) => patch({ skill })}
            options={[{ value: "", label: copy.any }, ...SKILLS[lang].map((item) => ({ value: item, label: item }))]}
          />
          <Chip
            label={copy.style}
            value={draft.style}
            empty={!draft.style}
            display={draft.style || copy.style}
            icon={<PaletteIcon />}
            onChange={(style) => patch({ style })}
            options={[{ value: "", label: copy.any }, ...STYLES[lang].map((item) => ({ value: item, label: item }))]}
          />
          <span className={styles.modelPill}>
            <Chip
              label={copy.auto}
              value={draft.model}
              empty={!draft.model}
              display={draft.model || copy.auto}
              icon={<LayersIcon />}
              onChange={(model) => patch({ model })}
              options={[{ value: "", label: copy.auto }, ...MODELS.map((item) => ({ value: item, label: item }))]}
            />
            <span className={styles.pillDivider} aria-hidden="true" />
            <Chip
              label={copy.pref}
              value={draft.pref}
              empty={!draft.pref}
              display={draft.pref || copy.pref}
              onChange={(pref) => patch({ pref })}
              options={[{ value: "", label: copy.any }, ...PREFS[lang].map((item) => ({ value: item, label: item }))]}
            />
          </span>
        </ComposerActionGroup>

        <ComposerActionGroup align="end">
          <span className={styles.toggle} title={copy.canvasTip}>
            <Switch
              size="sm"
              label={copy.canvas}
              checked={draft.canvas}
              onChange={(canvas) => patch({ canvas })}
            />
          </span>
          <ComposerSubmit aria-label={copy.send} title={copy.send} className={styles.send}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 13V3.5M3.8 7.6 8 3.4l4.2 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ComposerSubmit>
        </ComposerActionGroup>
      </ComposerActions>
    </Composer>
  );
}
