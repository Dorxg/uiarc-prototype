import { useEffect, useState } from "react";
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
  const { t } = useLocale();
  const p = t.home.promo;
  const [left, setLeft] = useState(() => msUntilEndOfDay());

  useEffect(() => {
    const tick = () => setLeft(msUntilEndOfDay());
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const clock = formatCountdown(left);

  return (
    <div className={styles.strip} role="region" aria-label={p.region}>
      <button
        type="button"
        className={styles.link}
        aria-label={p.aria.replace("{clock}", clock)}
        onClick={() => onOpenOffer?.()}
      >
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
