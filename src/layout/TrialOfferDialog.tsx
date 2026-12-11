import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GlassButton } from "@/components/liquid-glass";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { useLocale } from "@/i18n/LocaleProvider";
import styles from "./TrialOfferDialog.module.css";

/** One-row proof chips — short labels, outcome-led. */
const PERKS = [
  { zh: "热门全模型", en: "Top models", icon: "tools-sparkles" },
  { zh: "商用去水印", en: "No watermark", icon: "identity-shield-check" },
  { zh: "官方免费资产", en: "Free assets", icon: "layouts-layers-2" },
  { zh: "更多会员权益", en: "More perks", icon: "tools-crown" },
] as const;

type ModelMark = { id: string; name: string; src: string };

/** Avatar group — monochrome white glyphs on glass circles (HappyWan / MAGI-2 official, rest lobehub.com/icons). */
const MODEL_MARKS: readonly ModelMark[] = [
  { id: "happywan", name: "HappyWan", src: "/brand/models/happywan-mono.png" },
  { id: "magi-2", name: "MAGI-2", src: "/brand/models/magi-2-mono.svg" },
  { id: "seedance", name: "Seedance", src: "/brand/models/bytedance.svg" },
  { id: "wan", name: "Wan", src: "/brand/models/qwen.svg" },
  { id: "minimax", name: "MiniMax", src: "/brand/models/minimax.svg" },
  { id: "deepseek", name: "DeepSeek", src: "/brand/models/deepseek.svg" },
  { id: "doubao", name: "豆包", src: "/brand/models/doubao.svg" },
  { id: "kling", name: "Kling", src: "/brand/models/kling.svg" },
  { id: "vidu", name: "Vidu", src: "/brand/models/vidu.svg" },
];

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
  const millis = Math.floor(ms % 1000);
  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    millis: String(millis).padStart(3, "0"),
  };
}

/**
 * Limited-time trial offer — anchored price, loss cue, outcome payoff.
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
    const id = window.setInterval(tick, 48);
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
      <div className={styles.stage}>
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
          >
            <div className={styles.halo} aria-hidden="true">
              <span className={styles.haloSpin} />
              <span className={styles.haloOrb} data-tone="cyan" />
              <span className={styles.haloOrb} data-tone="amber" />
              <span className={styles.haloOrb} data-tone="violet" />
            </div>

            <div className={styles.body}>
              {/* 1 · Hook：身份 + 稀缺角标 + 模型 avatar group */}
              <header className={styles.hook}>
                <div className={styles.titleWrap}>
                  <h2 id={titleId} className={styles.title}>
                    <span className={styles.titleText}>{zh ? "高级版限时体验" : "Premium limited trial"}</span>
                  </h2>
                  <span className={styles.badge}>{zh ? "限时开通" : "Limited open"}</span>
                </div>
                <div className={styles.modelRow}>
                  <div className={styles.modelMarks} aria-hidden="true">
                    {MODEL_MARKS.map((model) => (
                      <span
                        key={model.id}
                        className={styles.modelMark}
                        title={model.name}
                      >
                        <img src={model.src} alt="" width={28} height={28} draggable={false} />
                      </span>
                    ))}
                  </div>
                  <p className={styles.modelCopy}>
                    {zh ? "累计 138+ 个热门模型 · 新上线 " : "138+ popular models · New: "}
                    <span className={styles.modelNew}>HappyWan、MAGI-2</span>
                  </p>
                </div>
              </header>

              {/* 2 · Deal：价格锚 + 权益佐证 */}
              <section className={styles.deal} aria-label={zh ? "优惠价格" : "Offer price"}>
                <div className={styles.priceRow}>
                  <p className={styles.price}>
                    <span className={styles.priceValue}>¥19.90</span>
                  </p>
                  <p className={styles.anchor}>
                    <span className={styles.anchorWas}>{zh ? "同等权益参考 ¥69" : "Equivalent ref. ¥69"}</span>
                  </p>
                </div>
                <p className={styles.creditHit}>
                  <strong>{zh ? "到账 207 积分" : "207 credits in"}</strong>
                  <span>{zh ? "约 207 张图片 / 41 秒视频 · 含最新模型" : "~207 images / 41s video · incl. latest models"}</span>
                </p>
                <ul className={styles.proof}>
                  {PERKS.map((perk) => (
                    <li key={perk.zh}>
                      <span className={styles.proofIcon} aria-hidden="true">
                        <UseAnimIcon name={perk.icon} size={16} hoverPlay={false} />
                      </span>
                      <span className={styles.proofText}>{zh ? perk.zh : perk.en}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 4 · Close：损失厌恶贴住行动按钮 */}
                <section className={styles.closeZone}>
                  <p className={styles.urgencyLabel} id={descId}>
                    {zh ? "距专属开通结束仅剩" : "Exclusive open ends in"}
                  </p>
                  <div className={styles.countdown} aria-live="polite" aria-label={zh ? "剩余时间" : "Time left"}>
                    <TimeCell value={clock.hours} unit={zh ? "时" : "h"} flip />
                    <span className={styles.countdownSep} aria-hidden="true">
                      :
                    </span>
                    <TimeCell value={clock.minutes} unit={zh ? "分" : "m"} flip />
                    <span className={styles.countdownSep} aria-hidden="true">
                      :
                    </span>
                    <TimeCell value={clock.seconds} unit={zh ? "秒" : "s"} flip />
                    <span className={styles.countdownSep} aria-hidden="true">
                      :
                    </span>
                    <TimeCell
                      value={String(Math.floor(Number(clock.millis) / 100) * 100).padStart(3, "0")}
                      unit={zh ? "毫秒" : "ms"}
                    />
                  </div>
                  <GlassButton
                    type="button"
                    material="tinted"
                    size="lg"
                    pull={false}
                    className={styles.cta}
                    onClick={() => {
                      onActivate?.();
                      onOpenChange(false);
                    }}
                  >
                    {zh ? "领取 ¥19.90 优惠" : "Claim ¥19.90 offer"}
                    <UseAnimIcon name="arrows-chevron-right" size={16} hoverPlay={false} aria-hidden="true" />
                  </GlassButton>
                  <p className={styles.renewNote}>
                    {zh
                      ? "7 天后按体验版连续包月 ¥69.00/月 自动续费，可随时取消"
                      : "After 7 days, renews at ¥69.00/mo. Cancel anytime."}
                  </p>
                </section>

              {/* 5 · Cool-down：冷静条款远离热区 */}
              <p className={styles.fine}>
                {zh
                  ? "仅限本次 · 倒计时结束入口关闭 · 专属开通已开启"
                  : "This round only · entry closes when timer ends"}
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
                      {zh ? "查看完整套餐" : "View all plans"}
                    </button>
                  </>
                ) : null}
              </p>
            </div>
          </div>

        <button
          type="button"
          className={styles.close}
          aria-label={zh ? "关闭" : "Close"}
          onClick={() => onOpenChange(false)}
        >
          <UseAnimIcon name="indicators-x" size={18} hoverPlay={false} aria-hidden="true" />
        </button>
      </div>
    </div>,
    document.body,
  );
}

function TimeCell({
  value,
  unit,
  accent = false,
  flip = false,
}: {
  value: string;
  unit: string;
  accent?: boolean;
  flip?: boolean;
}) {
  const prevRef = useRef(value);
  const [prev, setPrev] = useState(value);
  const [curr, setCurr] = useState(value);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!flip) {
      setCurr(value);
      prevRef.current = value;
      return;
    }
    if (value === prevRef.current) return;
    setPrev(prevRef.current);
    setCurr(value);
    prevRef.current = value;
    setTick((n) => n + 1);
  }, [value, flip]);

  if (!flip) {
    return (
      <div className={styles.timeCell} data-flip="" data-accent={accent || undefined}>
        <div className={styles.plainBox} aria-hidden="true">
          <span className={styles.flipNum}>{value}</span>
        </div>
        <span className={styles.srOnly}>{value}</span>
        <span className={styles.timeUnit}>{unit}</span>
      </div>
    );
  }

  return (
    <div className={styles.timeCell} data-flip="" data-accent={accent || undefined}>
      <div className={styles.flipBox} key={tick} aria-hidden="true">
        <div className={styles.flipHalfTop}>
          <span className={styles.flipNum}>{curr}</span>
        </div>
        <div className={styles.flipHalfBottom}>
          <span className={styles.flipNum}>{tick > 0 ? prev : curr}</span>
        </div>
        {tick > 0 ? (
          <>
            <div className={`${styles.flipHalfTop} ${styles.flipFoldTop}`}>
              <span className={styles.flipNum}>{prev}</span>
            </div>
            <div className={`${styles.flipHalfBottom} ${styles.flipFoldBottom}`}>
              <span className={styles.flipNum}>{curr}</span>
            </div>
          </>
        ) : null}
      </div>
      <span className={styles.timeUnit}>{unit}</span>
      <span className={styles.srOnly}>{curr}</span>
    </div>
  );
}

export default TrialOfferDialog;
