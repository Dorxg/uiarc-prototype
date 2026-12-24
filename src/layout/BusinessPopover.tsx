import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/arc/button/button";
import { GlassCard, type GlassOptics } from "@/components/liquid-glass";
import { useLocale } from "@/i18n/LocaleProvider";
import styles from "./BusinessPopover.module.css";

/** Even frost and one thin rim line. No bevel light: on a panel this size it reads as grey smudges along the edge. */
const TOOLTIP_GLASS: GlassOptics = {
  saturation: 1.7,
  light: 0,
  borderAlpha: 0.7,
  borderWidth: 1,
  dark: { tint: 0.26, borderAlpha: 0.26 },
};

// Both codes live in public/assets/business/. The business code is the one the home prototype already used.
const BUSINESS_QR = `${import.meta.env.BASE_URL}assets/business/business-qr.png`;
const WECHAT_QR = `${import.meta.env.BASE_URL}assets/business/wechat-qr.png`;
const WECOM_QR = `${import.meta.env.BASE_URL}assets/business/wecom-qr.png`;
// Business form address. Not provided yet: while this is empty the link is clickable but stays on the page.
// Set it to the real form URL and the link opens it in a new tab.
const BUSINESS_FORM_URL = "";

// Each caption is one short line in Chinese; the English captions are split so they fit the ~138px column.
const COPY = {
  zh: {
    title: "商务合作",
    business: ["提交信息加入商务群"],
    wechat: ["模型与品牌合作咨询"],
    businessQrAlt: "商务群二维码",
    wechatQrAlt: "微信咨询二维码",
    wecomTitle: "专属商务顾问",
    wecomSub: "1v1 定制团队方案与报价",
    wecomHint: "企业微信 / 微信扫码添加",
    wecomQrAlt: "企业微信商务二维码",
  },
  en: {
    title: "Business",
    business: ["Submit details to", "join official group"],
    wechat: ["Contact us for", "model & brand partners"],
    businessQrAlt: "Business group QR code",
    wechatQrAlt: "WeChat contact QR code",
    wecomTitle: "Sales Advisor",
    wecomSub: "1-on-1 team plans & pricing",
    wecomHint: "Scan with WeCom or WeChat",
    wecomQrAlt: "WeCom sales QR code",
  },
} as const;

function CaptionLines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((line, index) => (
        <span key={line}>
          {index > 0 ? <br /> : null}
          {line}
        </span>
      ))}
    </>
  );
}

/**
 * Top-bar trigger that shows two QR codes in a small card on hover (or keyboard focus, or a click for touch).
 * Closes when the pointer leaves, focus leaves, Escape is pressed, or the user clicks outside.
 */
export function BusinessPopover({
  triggerClassName,
  button = false,
  placement = "bottom",
  variant = "dual",
  children,
}: {
  triggerClassName?: string;
  /** Draws the trigger as a large secondary app button instead of a bare one. */
  button?: boolean;
  /** "top" opens the card above the trigger. "left" opens the card beside the trigger, for use inside a dropdown menu. */
  placement?: "bottom" | "top" | "left";
  /** "wecom" shows the single WeCom sales QR with title and subtitle. */
  variant?: "dual" | "wecom";
  children: ReactNode;
}) {
  const { locale } = useLocale();
  const copy = COPY[locale.startsWith("zh") ? "zh" : "en"];
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // A click only ever opens: hover or focus has already opened the card by then, so a toggle would close it again.
  const triggerProps = {
    type: "button",
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    onClick: () => setOpen(true),
  } as const;
  const placementClass = { bottom: "", top: ` ${styles.popoverTop}`, left: ` ${styles.popoverLeft}` }[placement];

  return (
    <span
      ref={wrapRef}
      className={styles.wrap}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false);
      }}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!wrapRef.current?.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      {button ? (
        <Button variant="secondary" size="lg" className={triggerClassName} {...triggerProps}>
          {children}
        </Button>
      ) : (
        <button className={triggerClassName} {...triggerProps}>
          {children}
        </button>
      )}
      {open ? (
        <span
          className={`${styles.popover}${placementClass}`}
          role="dialog"
          aria-label={variant === "wecom" ? copy.wecomTitle : copy.title}
        >
          {variant === "wecom" ? (
            <GlassCard
              className={`rounded-[24px] ${styles.tooltipCard}`}
              tint={0.6}
              blur={22}
              optics={TOOLTIP_GLASS}
            >
              <span className={styles.wecomHeader}>
                <span className={styles.wecomTitle}>{copy.wecomTitle}</span>
                <span className={styles.wecomSub}>{copy.wecomSub}</span>
              </span>
              <span className={styles.wecomQrBox}>
                <img className={styles.wecomQr} src={WECOM_QR} alt={copy.wecomQrAlt} title="" width={240} height={240} />
              </span>
              <span className={styles.wecomHint}>
                <span className={styles.wecomDot} aria-hidden="true" />
                {copy.wecomHint}
              </span>
            </GlassCard>
          ) : (
            <span className={styles.card}>
            <span className={styles.codes}>
              <span className={styles.code}>
                {/* title="" suppresses the native browser tooltip that some engines show from alt. */}
                <img src={BUSINESS_QR} alt={copy.businessQrAlt} title="" width={400} height={400} />
                <a
                  className={styles.captionLink}
                  href={BUSINESS_FORM_URL || "#"}
                  title=""
                  target={BUSINESS_FORM_URL ? "_blank" : undefined}
                  rel={BUSINESS_FORM_URL ? "noopener noreferrer" : undefined}
                  onClick={(event) => {
                    if (!BUSINESS_FORM_URL) event.preventDefault();
                  }}
                >
                  <CaptionLines lines={copy.business} />
                  <svg className={styles.arrow} viewBox="0 0 10 10" aria-hidden="true" focusable="false">
                    <path
                      d="M1.5 5h7M5.5 2 8.5 5l-3 3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </span>
              <span className={styles.code}>
                <img src={WECHAT_QR} alt={copy.wechatQrAlt} title="" width={500} height={500} />
                <span className={styles.caption}>
                  <CaptionLines lines={copy.wechat} />
                </span>
              </span>
            </span>
          </span>
          )}
        </span>
      ) : null}
    </span>
  );
}
