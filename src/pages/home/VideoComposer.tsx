import { useRef, useState } from "react";
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerSubmit,
} from "@/components/composer/composer";
import {
  hasAgreedMediaUpload,
  MediaUploadAgreementDialog,
} from "@/components/MediaUploadAgreementDialog";
import { WorkspaceSwitcher } from "@/layout/WorkspaceSwitcher";
import { useWorkspace } from "@/pages/space/useWorkspace";
import { Chip } from "./ComposerChip";
import styles from "./VideoComposer.module.css";

type Lang = "zh" | "en";

/** The part of the draft the shortcuts under the panel can set too. Empty = default. */
export type VideoPick = { skill: string; model: string };

export type VideoDraft = VideoPick & {
  prompt: string;
  projectId: string;
  style: string;
  mode: string;
  pref: string;
};

const SKILLS = [
  { id: "master", zh: "创意大师", en: "Idea master" },
  { id: "remake", zh: "爆款复刻", en: "Viral remake" },
  { id: "image", zh: "图片生成", en: "Image generation" },
  { id: "video", zh: "视频生成", en: "Video generation" },
  { id: "audio-comic", zh: "声漫剧场", en: "Audio-comic" },
  { id: "images-to-video", zh: "图片成片", en: "Images to video" },
];
const STYLES = {
  zh: ["写实电影", "国风水墨", "日系动漫", "3D 国漫", "赛博朋克", "美式漫画"],
  en: ["Cinematic realism", "Ink painting", "Anime", "3D animation", "Cyberpunk", "Comic"],
};

const DEFAULT_MODEL = "DeepSeek";
const MODELS = ["Happy Wan", "Seedance 2.6 Flash", "Seed Audio 1.5", "Seedance 2.0", "Veo 3.1", "Kling 2.5 Turbo", "Wan 2.5"];
const PREFS = {
  zh: ["画质优先", "速度优先", "成本优先"],
  en: ["Quality first", "Speed first", "Cost first"],
};

const COPY = {
  zh: {
    placeholder: "告诉我你想做什么，我会帮你梳理思路，一步步完成创作。",
    manual: "产品手册",
    upload: "上传素材",
    mention: "引用资产",
    model: "模型",
    pref: "创作偏好",
    skill: "技能",
    style: "风格",
    mode: "创作模式",
    modes: { agent: "Agent 模式", quick: "快速模式" },
    any: "不限",
    send: "开始创作",
  },
  en: {
    placeholder: "Tell me what you want to make. I'll help you plan it and finish it step by step.",
    manual: "User guide",
    upload: "Upload assets",
    mention: "Reference assets",
    model: "Model",
    pref: "Preferences",
    skill: "Skill",
    style: "Style",
    mode: "Mode",
    modes: { agent: "Agent mode", quick: "Quick mode" },
    any: "Any",
    send: "Start creating",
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
export function VideoComposer({
  lang,
  pick,
  onPick,
  onSubmit,
}: {
  lang: Lang;
  pick: VideoPick;
  onPick: (next: Partial<VideoPick>) => void;
  onSubmit: (draft: VideoDraft) => void;
}) {
  const copy = COPY[lang];
  const workspace = useWorkspace();
  const projects = workspace.projects;
  const projectId = workspace.activeProject?.id ?? projects[0]?.id ?? "";
  const [draft, setDraft] = useState({ style: "", mode: "agent", pref: "" });
  const [prompt, setPrompt] = useState("");
  const [agreeOpen, setAgreeOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const requestUpload = () => {
    if (hasAgreedMediaUpload()) {
      fileInputRef.current?.click();
    } else {
      setAgreeOpen(true);
    }
  };
  const patch = (next: Partial<typeof draft>) => setDraft((current) => ({ ...current, ...next }));

  return (
    <Composer
      className={styles.composer}
      value={prompt}
      onValueChange={setPrompt}
      onSubmit={(text) => onSubmit({ ...draft, ...pick, projectId, prompt: text.trim() })}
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

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*"
        style={{ display: "none" }}
      />
      <MediaUploadAgreementDialog
        open={agreeOpen}
        onClose={() => setAgreeOpen(false)}
        onAgree={() => {
          setAgreeOpen(false);
          fileInputRef.current?.click();
        }}
      />
      <ComposerActions className={styles.tools}>
        <ComposerActionGroup>
          <button
            type="button"
            className={styles.plus}
            aria-label={copy.upload}
            title={copy.upload}
            onClick={requestUpload}
          >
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
            value={pick.skill}
            display={SKILLS.find((item) => item.id === pick.skill)?.[lang] ?? copy.skill}
            icon={<SkillIcon />}
            onChange={(skill) => onPick({ skill })}
            options={[{ value: "", label: copy.any }, ...SKILLS.map((item) => ({ value: item.id, label: item[lang] }))]}
          />
          <Chip
            label={copy.style}
            value={draft.style}
            display={draft.style || copy.style}
            onChange={(style) => patch({ style })}
            options={[{ value: "", label: copy.any }, ...STYLES[lang].map((item) => ({ value: item, label: item }))]}
          />
          <span className={styles.pair}>
            <Chip
              label={copy.model}
              value={pick.model}
              display={pick.model || DEFAULT_MODEL}
              chevron={false}
              onChange={(model) => onPick({ model })}
              options={[{ value: "", label: DEFAULT_MODEL }, ...MODELS.map((item) => ({ value: item, label: item }))]}
            />
            <span className={styles.pairDivider} aria-hidden="true" />
            <Chip
              label={copy.pref}
              value={draft.pref}
              display={draft.pref || copy.pref}
              onChange={(pref) => patch({ pref })}
              options={[{ value: "", label: copy.any }, ...PREFS[lang].map((item) => ({ value: item, label: item }))]}
            />
          </span>
        </ComposerActionGroup>

        <ComposerActionGroup align="end">
          <WorkspaceSwitcher mode="project" compact />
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
