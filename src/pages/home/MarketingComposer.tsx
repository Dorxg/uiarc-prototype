import { useRef, useState } from "react";
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerSubmit,
} from "@/components/composer/composer";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import {
  hasAgreedMediaUpload,
  MediaUploadAgreementDialog,
} from "@/components/MediaUploadAgreementDialog";
import { Chip, PaletteIcon } from "./ComposerChip";
import styles from "./MarketingComposer.module.css";

type Lang = "zh" | "en";

const MODELS = ["Seedance 2.0", "Veo 3.1", "Kling 2.5 Turbo", "Wan 2.5"];

const OPTIONS = {
  zh: {
    skills: ["商品海报", "电商主图", "带货短片", "热门 Skill"],
    ideas: ["卖点提炼", "场景种草", "对比测评", "节日促销"],
    styles: ["简约高级", "国潮插画", "清新自然", "科技质感", "复古胶片"],
    prefs: ["画质优先", "速度优先", "成本优先"],
  },
  en: {
    skills: ["Product poster", "Hero images", "Promo clip", "Trending skill"],
    ideas: ["Selling points", "Lifestyle", "Comparison", "Holiday sale"],
    styles: ["Minimal premium", "Illustrated", "Fresh & natural", "Tech", "Retro film"],
    prefs: ["Quality first", "Speed first", "Cost first"],
  },
};

const COPY = {
  zh: {
    placeholder: "添加商品，写下核心卖点或创意方向，让工作室为你补全生成方案",
    product: "商品",
    role: "角色",
    addProduct: "添加商品素材",
    addRole: "添加角色素材",
    upload: "上传素材",
    mention: "引用资产",
    skill: "技能",
    idea: "创意",
    style: "风格",
    auto: "智能匹配模型",
    pref: "创作偏好",
    mode: "创作模式",
    modes: { agent: "Agent 模式", quick: "快速模式" },
    canvas: "画布",
    canvasTip: "开启后，在无限画布里生成并串联所有节点",
    any: "不限",
    send: "开始创作",
  },
  en: {
    placeholder: "Add a product, then write the key selling point or creative direction — the studio fills in the plan",
    product: "Product",
    role: "Model",
    addProduct: "Add product assets",
    addRole: "Add model assets",
    upload: "Upload assets",
    mention: "Reference assets",
    skill: "Skill",
    idea: "Idea",
    style: "Style",
    auto: "Auto-match model",
    pref: "Preferences",
    mode: "Mode",
    modes: { agent: "Agent mode", quick: "Quick mode" },
    canvas: "Canvas",
    canvasTip: "Generate and link every node on the infinite canvas",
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
      <circle cx="8" cy="8" r="5.6" stroke="currentColor" strokeWidth="1.3" strokeDasharray="2.2 2.2" />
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

function Plus() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The 营销 create panel (营销智能工坊): product / model asset slots on the left, a brief box on the
 * right, and the same skill / idea / style / model row the other studio panels use.
 */
export function MarketingComposer({ lang, onSubmit }: { lang: Lang; onSubmit: () => void }) {
  const copy = COPY[lang];
  const options = OPTIONS[lang];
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
  const [draft, setDraft] = useState({ skill: "", idea: "", style: "", model: "", pref: "", mode: "agent", canvas: true });
  const patch = (next: Partial<typeof draft>) => setDraft((current) => ({ ...current, ...next }));
  const list = (items: string[]) => [{ value: "", label: copy.any }, ...items.map((item) => ({ value: item, label: item }))];

  return (
    <Composer className={styles.composer} value={prompt} onValueChange={setPrompt} onSubmit={() => onSubmit()}>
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
      <div className={styles.body}>
        <div className={styles.slots}>
          <button
            type="button"
            className={styles.slot}
            aria-label={copy.addProduct}
            title={copy.addProduct}
            onClick={requestUpload}
          >
            <span className={styles.slotLabel}>{copy.product}</span>
            <Plus />
          </button>
          <button
            type="button"
            className={styles.slot}
            aria-label={copy.addRole}
            title={copy.addRole}
            onClick={requestUpload}
          >
            <span className={styles.slotLabel}>{copy.role}</span>
            <Plus />
          </button>
        </div>
        <ComposerInput aria-label={copy.placeholder} placeholder={copy.placeholder} className={styles.input} />
      </div>

      <ComposerActions>
        <ComposerActionGroup>
          <button
            type="button"
            className={styles.plus}
            aria-label={copy.upload}
            title={copy.upload}
            onClick={requestUpload}
          >
            <Plus />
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
            options={list(options.skills)}
          />
          <span className={styles.pill} data-tone="solid">
            <Chip
              label={copy.idea}
              value={draft.idea}
              display={draft.idea || copy.idea}
              onChange={(idea) => patch({ idea })}
              options={list(options.ideas)}
            />
            <Chip
              label={copy.style}
              value={draft.style}
              display={draft.style || copy.style}
              icon={<PaletteIcon />}
              onChange={(style) => patch({ style })}
              options={list(options.styles)}
            />
          </span>
          <span className={styles.pill}>
            <Chip
              label={copy.auto}
              value={draft.model}
              empty={!draft.model}
              display={draft.model || copy.auto}
              icon={<LayersIcon />}
              onChange={(model) => patch({ model })}
              options={[{ value: "", label: copy.auto }, ...MODELS.map((item) => ({ value: item, label: item }))]}
            />
            <span className={styles.divider} aria-hidden="true" />
            <Chip
              label={copy.pref}
              value={draft.pref}
              empty={!draft.pref}
              display={draft.pref || copy.pref}
              onChange={(pref) => patch({ pref })}
              options={list(options.prefs)}
            />
          </span>
        </ComposerActionGroup>

        <ComposerActionGroup align="end">
          <span className={styles.toggle} title={copy.canvasTip}>
            <Switch size="sm" label={copy.canvas} checked={draft.canvas} onChange={(canvas) => patch({ canvas })} />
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
