import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { ShinyText } from "@/ApexUI-Kit/ShinyText/ShinyText";
import { useLocale } from "@/i18n/LocaleProvider";
import styles from "./PromoStrip.module.css";

/** Outer slot: 8px margin + 40px bar + 8px margin. */
export const PROMO_STRIP_HEIGHT = 40;

function msUntilEndOfDay(now = Date.now()) {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return Math.max(0, end.getTime() - now);
}

function formatCountdown(ms: number) {
  const total = Math.floor(ms / 1000);
  const hh = String(Math.floor(total / 3600)).padStart(2, "0");
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

type PromoStripProps = {
  onDismiss: () => void;
  onOpenOffer?: () => void;
};

export function PromoStrip({ onDismiss, onOpenOffer }: PromoStripProps) {
  const { locale, t } = useLocale();
  const isZh = locale.startsWith("zh");
  const p = t.home.promo;
  const badgeLabel = isZh ? "限时优惠" : "LIMITED";
  const [left, setLeft] = useState(() => msUntilEndOfDay());
  const [activeSlide, setActiveSlide] = useState<0 | 1>(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const tick = () => setLeft(msUntilEndOfDay());
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, 5000);
    return () => window.clearInterval(id);
  }, [activeSlide, paused, reducedMotion]);

  const clock = formatCountdown(left);
  const isSeedance = activeSlide === 1;

  return (
    <div
      className={styles.strip}
      data-variant={isSeedance ? "seedance" : "vip"}
      role="region"
      aria-label={p.region}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      {isSeedance ? (
        <button
          type="button"
          className={`${styles.link} ${styles.seedanceLink}`}
          aria-label="Seedance 2.6 Flash 降价 10%！短剧批量出片，成本再压一档！"
          onClick={() => onOpenOffer?.()}
        >
          <span className={styles.seedanceTagIcon} aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
              <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
            </svg>
          </span>
          <strong className={styles.seedanceTitle}>
            Seedance 2.6 <em>Flash</em>
            <span className={styles.seedanceOff}>{isZh ? "降价 10%！" : "10% OFF!"}</span>
          </strong>
          <span className={styles.seedanceDivider} aria-hidden="true" />
          <span className={styles.seedanceSub}>
            {isZh ? "短剧批量出片，成本再压一档！" : "Batch short-drama generation at lower cost!"}
          </span>
        </button>
      ) : (
        <button
          type="button"
          className={styles.link}
          aria-label={p.aria.replace("{clock}", clock)}
          onClick={() => onOpenOffer?.()}
        >
          <span className={styles.badge} aria-hidden="true">{badgeLabel}</span>
          <ShinyText
            className={styles.copy}
            text={p.copy}
            speed={2.6}
            pause={0.7}
            spread={11}
            color="color-mix(in oklab, var(--promo-ink, oklch(20% 0.02 250)) 88%, transparent)"
            shineColor="color-mix(in oklab, white 82%, oklch(20% 0.02 250))"
          />
          <span className={styles.sep} aria-hidden="true" />
          <span className={styles.clock} aria-hidden="true">
            {clock.split(":").map((unit, index) => (
              <span key={index} className={styles.clockGroup}>
                {index > 0 ? <span className={styles.clockColon}>:</span> : null}
                <span className={styles.clockUnit}>{unit}</span>
              </span>
            ))}
          </span>
          <span className={styles.cta}>{p.cta}</span>
        </button>
      )}
      <div className={styles.dots} role="tablist" aria-label="优惠公告切换">
        {([0, 1] as const).map((idx) => (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={activeSlide === idx}
            aria-label={`切换到第 ${idx + 1} 条优惠`}
            className={styles.dot}
            data-active={activeSlide === idx || undefined}
            onClick={(event) => {
              event.stopPropagation();
              setActiveSlide(idx);
            }}
          />
        ))}
      </div>
      <button
        type="button"
        className={styles.close}
        aria-label={p.close}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onDismiss();
        }}
      >
        <UseAnimIcon name="indicators-circle-x" size={14} hoverPlay expandHitArea aria-hidden="true" />
      </button>
    </div>
  );
}
