import { createPortal } from "react-dom";
import { useEffect, useState, type CSSProperties } from "react";
import { DialogHeader } from "@/components/DialogHeader";
import { Icon } from "@/components/Icon";
import { toast } from "@/components/arc/toast/toast";
import { Button } from "@/components/arc/button/button";
import styles from "./AssetDetailDialog.module.css";

export type AssetDetailItem = {
  id: string;
  title: string;
  fileName: string;
  hue: number;
  sourceLabel: string;
  isPublic?: boolean;
  isAi?: boolean;
  isVideo?: boolean;
  resolution: string;
  aspectRatio: string;
  duration?: string;
  fileSize: string;
  format: string;
  creator: string;
  createdAt: string;
};

type Props = {
  asset: AssetDetailItem | null;
  lang: "zh" | "en";
  onClose: () => void;
  onPromotePublic?: (id: string) => void;
};

export function AssetDetailDialog({ asset, lang, onClose, onPromotePublic }: Props) {
  const [promoted, setPromoted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setPromoted(Boolean(asset?.isPublic));
    setPlaying(false);
    setFullscreen(false);
    setMenuOpen(false);
  }, [asset?.id, asset?.isPublic]);

  useEffect(() => {
    if (!asset) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (fullscreen) setFullscreen(false);
      else onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [asset, fullscreen, onClose]);

  if (!asset) return null;

  const zh = lang === "zh";
  const c = zh
    ? {
        close: "关闭",
        aiTag: "含AI生成内容",
        source: "来源",
        promote: "转为公共资产",
        promoted: "已转为公共资产",
        promoteToast: "已转为公共资产，团队与项目成员均可复用。",
        resolution: "分辨率",
        ratio: "生成尺寸/比例",
        duration: "时长",
        size: "文件大小",
        format: "文件格式",
        more: "更多操作",
        download: "下载原文件",
        downloadToast: "已开始下载（原型演示）",
        copyName: "复制文件名",
        copied: "已复制文件名",
        fullscreen: "全屏预览",
        exitFullscreen: "退出全屏",
      }
    : {
        close: "Close",
        aiTag: "AI-generated",
        source: "Source",
        promote: "Move to public assets",
        promoted: "In public assets",
        promoteToast: "Moved to public assets for reuse.",
        resolution: "Resolution",
        ratio: "Aspect ratio",
        duration: "Duration",
        size: "File size",
        format: "Format",
        more: "More actions",
        download: "Download file",
        downloadToast: "Download started (prototype)",
        copyName: "Copy filename",
        copied: "Filename copied",
        fullscreen: "Fullscreen",
        exitFullscreen: "Exit fullscreen",
      };

  const mediaStyle = {
    "--asset-hue": asset.hue,
  } as CSSProperties;

  const handlePromote = () => {
    if (promoted) return;
    setPromoted(true);
    onPromotePublic?.(asset.id);
    toast.success(c.promoteToast);
  };

  return createPortal(
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label={asset.fileName}
        data-fullscreen={fullscreen || undefined}
      >
        <DialogHeader title={asset.fileName} truncate onClose={onClose} closeLabel={c.close} />

        <div className={styles.body}>
          <section className={styles.stage} style={mediaStyle}>
            {asset.isAi ? <span className={styles.aiTag}>{c.aiTag}</span> : null}

            <div className={styles.mediaFrame} data-portrait={asset.aspectRatio === "9:16" || undefined}>
              <div className={styles.mediaArt} data-playing={playing || undefined} />
              {asset.isVideo ? (
                <button
                  type="button"
                  className={styles.playBtn}
                  aria-label={playing ? "Pause" : "Play"}
                  onClick={() => setPlaying((prev) => !prev)}
                >
                  <span className={playing ? styles.pauseIcon : styles.playTriangle} aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <button
              type="button"
              className={styles.fullscreenBtn}
              aria-label={fullscreen ? c.exitFullscreen : c.fullscreen}
              title={fullscreen ? c.exitFullscreen : c.fullscreen}
              onClick={() => setFullscreen((prev) => !prev)}
            >
              {fullscreen ? (
                <Icon name="indicators-x" size={15} aria-hidden="true" />
              ) : (
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                  <path d="M2.5 6V3.5a1 1 0 0 1 1-1H6M10 2.5h2.5a1 1 0 0 1 1 1V6M13.5 10v2.5a1 1 0 0 1-1 1H10M6 13.5H3.5a1 1 0 0 1-1-1V10" />
                </svg>
              )}
            </button>
          </section>

          {!fullscreen ? (
            <aside className={styles.info}>
              <div className={styles.infoTop}>
                <div className={styles.nameRow}>
                  <h3 className={styles.fileName}>{asset.fileName}</h3>
                  <div className={styles.moreWrap}>
                    <button
                      type="button"
                      className={styles.moreBtn}
                      aria-label={c.more}
                      aria-expanded={menuOpen}
                      onClick={() => setMenuOpen((prev) => !prev)}
                    >
                      <Icon name="indicators-more" size={18} aria-hidden="true" />
                    </button>
                    {menuOpen ? (
                      <div className={styles.moreMenu} role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            toast(c.downloadToast);
                          }}
                        >
                          {c.download}
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            navigator.clipboard?.writeText(asset.fileName).catch(() => {});
                            toast.success(c.copied);
                          }}
                        >
                          {c.copyName}
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className={styles.sourceBlock}>
                  <span className={styles.metaLabel}>{c.source}</span>
                  <p className={styles.sourceValue}>{asset.sourceLabel}</p>
                </div>

                <Button
                  type="button"
                  variant={promoted ? "secondary" : "primary"}
                  className={styles.primaryBtn}
                  onClick={handlePromote}
                >
                  {promoted ? c.promoted : c.promote}
                </Button>

                <dl className={styles.metaCard}>
                  <div>
                    <dt>{c.resolution}</dt>
                    <dd>{asset.resolution}</dd>
                  </div>
                  <div>
                    <dt>{c.ratio}</dt>
                    <dd>{asset.aspectRatio}</dd>
                  </div>
                  {asset.duration ? (
                    <div>
                      <dt>{c.duration}</dt>
                      <dd>{asset.duration}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>{c.size}</dt>
                    <dd>{asset.fileSize}</dd>
                  </div>
                  <div>
                    <dt>{c.format}</dt>
                    <dd>{asset.format}</dd>
                  </div>
                </dl>
              </div>

              <footer className={styles.infoFoot}>
                <span>{asset.creator}</span>
                <time>{asset.createdAt}</time>
              </footer>
            </aside>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
