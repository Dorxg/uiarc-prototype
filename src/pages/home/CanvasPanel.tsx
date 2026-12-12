import { useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { Composer, ComposerActionGroup, ComposerActions, ComposerInput, ComposerSubmit } from "@/components/composer/composer";
import styles from "./CanvasPanel.module.css";

type Lang = "zh" | "en";

const COPY = {
  zh: {
    newCanvas: "新建画布",
    nodes: ["剧本", "图片", "视频", "音频"],
    template: "模板",
    templates: [
      { id: "video", title: "视频创作" },
      { id: "image", title: "图像创作" },
    ],
    placeholder: "描述你想做的内容，@ 引用节点，/ 使用技能",
    send: "开始创作",
  },
  en: {
    newCanvas: "New canvas",
    nodes: ["Script", "Image", "Video", "Audio"],
    template: "Template",
    templates: [
      { id: "video", title: "Video" },
      { id: "image", title: "Image" },
    ],
    placeholder: "Describe what you want to make, @ to reference a node, / to use a skill",
    send: "Start creating",
  },
};

const NODE_ICONS = [
  <svg key="s" width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M4 2h6l3 3v9H4V2Z M9.5 2v3.5H13 M6 8.5h5M6 11h5" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /></svg>,
  <svg key="i" width="12" height="12" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" /><circle cx="6" cy="7" r="1.2" fill="currentColor" /><path d="m3 12 3.5-3 2.5 2 2-1.5 2 2" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /></svg>,
  <svg key="v" width="12" height="12" viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" /><path d="m7 6.2 3 1.8-3 1.8V6.2Z" fill="currentColor" /></svg>,
  <svg key="a" width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M6 11.5V4l6-1.5v7.5" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /><circle cx="4.6" cy="11.6" r="1.6" stroke="currentColor" strokeWidth="1.2" /><circle cx="10.6" cy="10" r="1.6" stroke="currentColor" strokeWidth="1.2" /></svg>,
];

/**
 * The 画布 create panel: a "new canvas" tile next to template covers, with a one-line Agent
 * prompt bar underneath (mirrors the production canvas entry).
 */
export function CanvasPanel({
  lang,
  href,
  onNavigate,
  onSubmit,
}: {
  lang: Lang;
  href: string;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>) => void;
  onSubmit: (prompt: string) => void;
}) {
  const copy = COPY[lang];
  const [prompt, setPrompt] = useState("");

  return (
    <div className={styles.root}>
      <div className={styles.row}>
        <Link className={styles.newCanvas} to={href} onClick={onNavigate}>
          <svg className={styles.links} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M24 28 C36 28 38 50 50 50" />
            <path d="M24 74 C36 74 38 50 50 50" />
            <path d="M76 28 C64 28 62 50 50 50" />
            <path d="M76 74 C64 74 62 50 50 50" />
          </svg>
          {copy.nodes.map((label, index) => (
            <span key={label} className={styles.node} data-slot={index} aria-hidden="true">
              {NODE_ICONS[index]}
              {label}
            </span>
          ))}
          <span className={styles.plusTile} aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span className={styles.newLabel}>{copy.newCanvas}</span>
        </Link>
        {copy.templates.map((item) => (
          <Link key={item.id} className={styles.tpl} data-tone={item.id} to={href} onClick={onNavigate}>
            <span className={styles.badge}>{copy.template}</span>
            <span className={styles.mock} aria-hidden="true" />
            <span className={styles.tplTitle}>{item.title}</span>
          </Link>
        ))}
      </div>

      <Composer
        className={styles.prompt}
        value={prompt}
        onValueChange={setPrompt}
        onSubmit={(text) => onSubmit(text.trim())}
      >
        <ComposerActions className={styles.promptRow}>
          <ComposerActionGroup className={styles.promptInput}>
            <img className={styles.avatar} src="/brand/uiarc-mark.svg?v=5" alt="" aria-hidden="true" />
            <ComposerInput aria-label={copy.placeholder} placeholder={copy.placeholder} />
          </ComposerActionGroup>
          <ComposerActionGroup align="end">
            <ComposerSubmit aria-label={copy.send} title={copy.send} className={styles.send}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 13V3.5M3.8 7.6 8 3.4l4.2 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </ComposerSubmit>
          </ComposerActionGroup>
        </ComposerActions>
      </Composer>
    </div>
  );
}
