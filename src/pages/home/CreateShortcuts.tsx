import { AudioLines, Fan, Flame, Image, Music, Play, Sparkles, type LucideIcon } from "lucide-react";
import { GlassCard, type GlassOptics } from "@/components/liquid-glass";
import type { VideoPick } from "./VideoComposer";
import styles from "./CreateShortcuts.module.css";

/** Same clear-glass optics as the top-bar theme switch and wallet capsule, so the tiles read as one material. */
const TILE_GLASS: GlassOptics = { saturation: 1.4, refraction: 1.25, light: 0.8, rim: 1, fresnel: 0.9, borderAlpha: 0.3 };

type Shortcut = {
  id: string;
  label: { zh: string; en: string };
  icon: LucideIcon;
  badge?: "HOT" | "NEW";
  pick: Partial<VideoPick>;
};

const SHORTCUTS: Shortcut[] = [
  { id: "master", label: { zh: "创意大师", en: "Idea master" }, icon: Sparkles, pick: { skill: "master" } },
  { id: "remake", label: { zh: "爆款复刻", en: "Viral remake" }, icon: Flame, pick: { skill: "remake" } },
  { id: "image", label: { zh: "图片生成", en: "Images" }, icon: Image, pick: { skill: "image" } },
  { id: "video", label: { zh: "视频生成", en: "Videos" }, icon: Play, pick: { skill: "video" } },
  { id: "wan", label: { zh: "Happy Wan", en: "Happy Wan" }, icon: Fan, badge: "HOT", pick: { model: "Happy Wan" } },
  {
    id: "seedance",
    label: { zh: "Seedance 2.6 Flash", en: "Seedance 2.6 Flash" },
    icon: AudioLines,
    badge: "NEW",
    pick: { model: "Seedance 2.6 Flash" },
  },
  {
    id: "seed-audio",
    label: { zh: "Seed Audio 1.5", en: "Seed Audio 1.5" },
    icon: Music,
    badge: "NEW",
    pick: { model: "Seed Audio 1.5" },
  },
];

/** One-tap starts under the 创作 panel: each sets the skill or model in the composer above, a second tap clears it. */
export function CreateShortcuts({
  lang,
  open,
  pick,
  onPick,
}: {
  lang: "zh" | "en";
  open: boolean;
  pick: VideoPick;
  onPick: (next: Partial<VideoPick>) => void;
}) {
  return (
    <div className={styles.reveal} data-open={open} inert={!open}>
      <div className={styles.clip}>
        <div className={styles.row} role="group" aria-label={lang === "zh" ? "快捷创作" : "Quick starts"}>
          {SHORTCUTS.map((item) => {
            const active = item.pick.skill ? pick.skill === item.pick.skill : pick.model === item.pick.model;
            const Glyph = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={styles.item}
                aria-pressed={active}
                onClick={() => onPick(!active ? item.pick : item.pick.skill ? { skill: "" } : { model: "" })}
              >
                <span className={styles.tileWrap}>
                  <GlassCard className={`rounded-[16px] ${styles.tile}`} blur={6} tint={0.35} optics={TILE_GLASS}>
                    <Glyph size={22} strokeWidth={1.7} aria-hidden="true" />
                  </GlassCard>
                  {item.badge ? (
                    <span className={styles.badge} data-tone={item.badge}>
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                <span className={styles.label}>{item.label[lang]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
