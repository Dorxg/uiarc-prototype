import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icon";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { Button } from "@/components/arc/button/button";
import styles from "./DesktopCreateHint.module.css";

type DesktopCreateHintProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DesktopCreateHint({ open, onOpenChange }: DesktopCreateHintProps) {
  const { locale } = useLocale();
  const zh = locale.startsWith("zh");
  const titleId = useId();
  const descId = useId();
  const [copied, setCopied] = useState(false);

  const loginUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}${import.meta.env.BASE_URL}`.replace(/\/$/, "") || window.location.origin;
  }, [open]);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      return undefined;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  const copyLoginLink = async () => {
    try {
      await navigator.clipboard.writeText(loginUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return createPortal(
    <div
      className={styles.backdrop}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
    >
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <button
          type="button"
          className={styles.close}
          aria-label={zh ? "关闭" : "Close"}
          onClick={() => onOpenChange(false)}
        >
          <UseAnimIcon name="indicators-circle-x" size={16} aria-hidden="true" />
        </button>

        <header className={styles.head}>
          <p className={styles.eyebrow}>{zh ? "移动端提示" : "Mobile tip"}</p>
          <h2 id={titleId} className={styles.title}>
            {zh ? "在电脑端实现你的创意" : "Bring your ideas to life on desktop"}
          </h2>
          <p id={descId} className={styles.body}>
            {zh
              ? "用更大的画布，创作更好的作品！视频创作请复制下方链接至 PC 端，享受更多创作功能～"
              : "A bigger canvas makes better work. Copy the link below and open it on a PC for the full creative toolkit."}
          </p>
        </header>

        <button
          type="button"
          className={styles.linkChip}
          onClick={() => void copyLoginLink()}
          aria-label={zh ? "复制登录链接" : "Copy login link"}
        >
          <span className={styles.linkUrl}>{loginUrl}</span>
          <span className={styles.linkAction}>
            <Icon name="code-copy" size={15} aria-hidden="true" />
            {copied ? (zh ? "已复制" : "Copied") : zh ? "复制" : "Copy"}
          </span>
        </button>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" className={styles.dismiss} onClick={() => onOpenChange(false)}>
            {zh ? "知道了" : "Got it"}
          </Button>
          <Button type="button" variant="primary" className={styles.primary} onClick={() => void copyLoginLink()}>
            <Icon name="code-copy" size={15} aria-hidden="true" />
            {copied ? (zh ? "已复制" : "Copied") : zh ? "复制登录链接" : "Copy login link"}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
