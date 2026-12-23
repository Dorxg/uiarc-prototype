import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/arc/button/button";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import styles from "./MediaUploadAgreementDialog.module.css";

const STORAGE_KEY = "uiarc.mediaUploadAgreed.v1";

export function hasAgreedMediaUpload(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markAgreedMediaUpload() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

const COPY = {
  zh: {
    title: "媒体上传协议",
    close: "关闭",
    cancel: "取消",
    agree: "我同意，继续",
    termsTitle: "此流程遵循 跳跃视界 的服务条款",
    termsBefore: "开始即表示你同意我们的",
    termsLink: "服务条款",
    termsMid: "和",
    privacyLink: "隐私政策",
    termsAfter: "。违规可能导致账号被封禁并承担法律责任。",
    items: [
      {
        title: "我上传的媒体归我所有",
        body: "我确认我拥有或已获授权使用我上传用于内容生成的所有媒体。",
      },
      {
        title: "我图片中的人物已表示同意",
        body: "每张可见人脸都必须获得本人许可。请负责任地使用 AI。",
      },
      {
        title: "我了解生成会消耗计算积分",
        body: "此过程需要时间并会消耗积分。可在个人资料中跟踪用量。",
      },
    ],
  },
  en: {
    title: "Media Upload Agreement",
    close: "Close",
    cancel: "Cancel",
    agree: "I agree, continue",
    termsTitle: "This flow follows Vistap's Terms of Service",
    termsBefore: "By continuing, you agree to our ",
    termsLink: "Terms of Service",
    termsMid: " and ",
    privacyLink: "Privacy Policy",
    termsAfter: ". Violations may result in account suspension and legal liability.",
    items: [
      {
        title: "I own the media I upload",
        body: "I confirm that I own or am authorized to use all media I upload for content generation.",
      },
      {
        title: "People in my images have consented",
        body: "Every visible face must have permission from the person shown. Please use AI responsibly.",
      },
      {
        title: "I understand generation consumes credits",
        body: "Generation takes time and consumes credits. You can track usage in your profile.",
      },
    ],
  },
} as const;

export function MediaUploadAgreementDialog({
  open,
  onClose,
  onAgree,
}: {
  open: boolean;
  onClose: () => void;
  onAgree: () => void;
}) {
  const { locale } = useLocale();
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const copy = COPY[lang];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const markSrc = locale.startsWith("zh")
    ? `${import.meta.env.BASE_URL}brand/uiarc-mark.svg?v=5`
    : `${import.meta.env.BASE_URL}brand/vistap-wave.svg?v=1`;

  return createPortal(
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-upload-agreement-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.topRow}>
          <img className={styles.mark} src={markSrc} alt="" height={28} draggable={false} />
          <button type="button" className={styles.close} aria-label={copy.close} onClick={onClose}>
            <UseAnimIcon name="indicators-x" size={16} aria-hidden="true" />
          </button>
        </div>

        <h2 id="media-upload-agreement-title" className={styles.title}>
          {copy.title}
        </h2>

        <div className={styles.sections}>
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>{copy.termsTitle}</h3>
            <p className={styles.sectionBody}>
              {copy.termsBefore}
              <a className={styles.link} href="#terms" onClick={(event) => event.preventDefault()}>
                {copy.termsLink}
              </a>
              {copy.termsMid}
              <a className={styles.link} href="#privacy" onClick={(event) => event.preventDefault()}>
                {copy.privacyLink}
              </a>
              {copy.termsAfter}
            </p>
          </section>

          {copy.items.map((item) => (
            <section key={item.title} className={styles.section}>
              <h3 className={styles.sectionTitle}>{item.title}</h3>
              <p className={styles.sectionBody}>{item.body}</p>
            </section>
          ))}
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" size="md" className={styles.actionBtn} onClick={onClose}>
            {copy.cancel}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            className={styles.actionBtn}
            onClick={() => {
              markAgreedMediaUpload();
              onAgree();
            }}
          >
            {copy.agree}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
