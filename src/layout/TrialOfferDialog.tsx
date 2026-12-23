import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import { Button } from "@/components/arc/button/button";
import styles from "./TrialOfferDialog.module.css";

const PERKS = [
  { zh: "热门全模型畅用", en: "All top models" },
  { zh: "商用无水印导出", en: "Commercial, no watermark" },
  { zh: "官方资产库免费用", en: "Free official assets" },
  { zh: "赠送名导实操好课", en: "Bonus masterclasses" },
] as const;

type TrialOfferDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onViewPlans?: () => void;
  onActivate?: () => void;
};

function msUntilEndOfDay(now = Date.now()) {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return Math.max(0, end.getTime() - now);
}

function splitCountdown(ms: number) {
  const hours = Math.floor(ms / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  const seconds = Math.floor((ms % 60_000) / 1000);
  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

/**
 * Quarterly VIP limited-time offer dialog — soft warm-to-sky hero header,
 * overlapping course bonus tag, and striped orange quarterly plan card.
 */
export function TrialOfferDialog({
  open,
  onOpenChange,
  onViewPlans,
  onActivate,
}: TrialOfferDialogProps) {
  const { locale } = useLocale();
  const zh = locale.startsWith("zh");
  const titleId = useId();
  const descId = useId();
  const [left, setLeft] = useState(() => msUntilEndOfDay());

  useEffect(() => {
    if (!open) return undefined;
    const tick = () => setLeft(msUntilEndOfDay());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onOpenChange]);

  if (!open || typeof document === "undefined") return null;

  const clock = splitCountdown(left);

  return createPortal(
    <div
      className={styles.backdrop}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <header className={styles.head}>
          <span className={styles.watermark} aria-hidden="true">
            VIP
          </span>
          <button
            type="button"
            className={styles.close}
            aria-label={zh ? "关闭" : "Close"}
            onClick={() => onOpenChange(false)}
          >
            <UseAnimIcon name="indicators-x" size={16} hoverPlay={false} aria-hidden="true" />
          </button>

          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            <span>{zh ? "季度会员限时特惠" : "Quarterly VIP Flash Offer"}</span>
            <span className={styles.eyebrowLine} aria-hidden="true" />
          </p>

          <h2 id={titleId} className={styles.title}>
            {zh ? (
              <>
                享折扣，<span className={styles.titleAccent}>再送积分</span>！
              </>
            ) : (
              <>
                Save big, <span className={styles.titleAccent}>plus bonus credits</span>!
              </>
            )}
          </h2>

          <span className={styles.bonusTag}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="8" width="18" height="4" rx="1" />
              <path d="M12 8v13" />
              <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
              <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
            </svg>
            {zh ? "再赠好课" : "Free course"}
          </span>
        </header>

        <div className={styles.body}>
          <section className={styles.planCard} aria-label={zh ? "季度会员特惠" : "Quarterly VIP offer"}>
            <span className={styles.planPill}>
              <UseAnimIcon name="tools-crown" size={14} hoverPlay={false} aria-hidden="true" />
              {zh ? "季度会员" : "Quarterly VIP"}
            </span>

            <div className={styles.priceBlock}>
              <div className={styles.priceRow}>
                <span className={styles.currency}>¥</span>
                <span className={styles.priceNum}>149</span>
                <span className={styles.priceUnit}>{zh ? "/季" : "/qtr"}</span>
                <span className={styles.priceWas}>¥207</span>
              </div>
              <p className={styles.creditPill} id={descId}>
                {zh ? "立省 ¥58 · 额外加赠 600 积分" : "Save ¥58 · +600 bonus credits"}
              </p>
            </div>

            <ul className={styles.perks}>
              {PERKS.map((perk) => (
                <li key={perk.zh} className={styles.perkItem}>
                  <UseAnimIcon name="indicators-check" size={13} hoverPlay={false} aria-hidden="true" />
                  <span>{zh ? perk.zh : perk.en}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className={styles.footer}>
            <div className={styles.countdownRow} aria-live="polite">
              <span className={styles.countdownLabel}>
                {zh ? "本轮特惠倒计时" : "Offer ends in"}
              </span>
              <span className={styles.countdown}>
                <span className={styles.clockCell}>{clock.hours}</span>
                <span className={styles.clockSep}>:</span>
                <span className={styles.clockCell}>{clock.minutes}</span>
                <span className={styles.clockSep}>:</span>
                <span className={styles.clockCell}>{clock.seconds}</span>
              </span>
            </div>

            <Button
              type="button"
              variant="primary"
              size="lg"
              className={styles.cta}
              onClick={() => {
                onActivate?.();
                onOpenChange(false);
              }}
            >
              <span>{zh ? "立即开通季度会员" : "Activate Quarterly VIP"}</span>
              <UseAnimIcon name="arrows-chevron-right" size={16} hoverPlay={false} aria-hidden="true" />
            </Button>

            <p className={styles.fine}>
              {zh ? "开通即刻到账积分与好课权益" : "Credits & course access unlock instantly"}
              {onViewPlans ? (
                <>
                  {" · "}
                  <button
                    type="button"
                    className={styles.plansLink}
                    onClick={() => {
                      onOpenChange(false);
                      onViewPlans();
                    }}
                  >
                    {zh ? "查看全部套餐" : "View all plans"}
                  </button>
                </>
              ) : null}
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default TrialOfferDialog;
