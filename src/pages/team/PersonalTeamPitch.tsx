import { useEffect, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { Crown, HardDrive, Users, Zap } from "lucide-react";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Button } from "@/components/arc/button/button";
import { LiquidGlass, type LiquidGlassItem } from "@/ApexUI-Kit/LiquidGlass/LiquidGlass";
import { BusinessPopover } from "@/layout/BusinessPopover";
import { MODEL_MARKS } from "@/layout/modelMarks";
import benefitStyles from "./PersonalTeamPitch.module.css";
import styles from "./TeamPage.module.css";
import { useTr } from "./teamI18n";

const vars = (values: Record<string, string | number>) => values as CSSProperties;
const FLUTED_BG = `${import.meta.env.BASE_URL}assets/team/fluted-glass-bg.jpg`;

/** Single full-pane liquid glass sheet over the tilted blue-amber backdrop. */
const BACKDROP_GLASS_ITEMS: LiquidGlassItem[] = [
  { id: "sheet", x: 0.5, y: 0.5, width: 1, height: 1, radius: 0 },
];

const BENEFITS = [
  {
    id: "points",
    Icon: Zap,
    title: "团队共享积分",
    body: "统一充值与消耗；共享团队积分，或按项目划独立额度。",
  },
  {
    id: "collab",
    Icon: Users,
    title: "多人席位与协作",
    body: "邀请、审核、按项目分配编辑或查看，进度团队内同步。",
  },
  {
    id: "storage",
    Icon: HardDrive,
    title: "大容量共享存储",
    body: "项目与资产沉淀复用，回收站与空间统一管理。",
  },
  {
    id: "plan",
    Icon: Crown,
    title: "团队会员权益",
    body: "席位、存储与积分随档位提升，创建者一处续费扩容。",
  },
] as const;

const TYPE_START = 350;
const TYPE_MS = 95;

/** The headline types itself in once, as in a text field. The rest of the line is laid out from the start, so nothing shifts. */
function TypedTitle({ text }: { text: string }) {
  const chars = Array.from(text);
  const [count, setCount] = useState(() => (matchMedia("(prefers-reduced-motion: reduce)").matches ? chars.length : 0));
  const done = count >= chars.length;

  useEffect(() => {
    if (done) return;
    const timer = window.setTimeout(() => setCount((n) => n + 1), count === 0 ? TYPE_START : TYPE_MS);
    return () => window.clearTimeout(timer);
  }, [count, done]);

  return (
    <h1 className={styles.pitchTitle} aria-label={text}>
      <span aria-hidden="true">
        {chars.slice(0, count).join("")}
        <span className={styles.pitchCaret} data-idle={done || undefined} />
        <span className={styles.pitchUntyped}>{chars.slice(count).join("")}</span>
      </span>
    </h1>
  );
}

/** The track slides by half its width, so each half (two copies) must be wider than the pane to loop without a gap. */
const MODEL_COPIES = [0, 1, 2, 3];

function ModelStrip({ label }: { label: string }) {
  return (
    <section className={benefitStyles.models} aria-label={label}>
      <div className={benefitStyles.modelTrack}>
        {MODEL_COPIES.map((copy) => (
          <ul key={copy} className={benefitStyles.modelList} aria-hidden={copy > 0 || undefined}>
            {MODEL_MARKS.map((model) => (
              <li key={model.id} className={benefitStyles.model}>
                <img className={benefitStyles.modelLogo} src={model.src} alt="" width={22} height={22} />
                {model.name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

/** Personal identity: persuade to open a team, don't show the live team console. */
export function PersonalTeamPitch() {
  const tr = useTr();
  const navigate = useNavigate();

  return (
    <div className={styles.pitch} data-fill-pane="" data-full-bleed-bg="">
      <div className={styles.pitchStage} aria-hidden="true">
        <div className={benefitStyles.flutedWrap}>
          <LiquidGlass
            className={benefitStyles.flutedGlass}
            image={FLUTED_BG}
            items={BACKDROP_GLASS_ITEMS}
            refraction={1.15}
            frost={0.18}
            chroma={0.6}
            vibrancy={0.78}
            tint="#ffffff"
            tintAmount={0.04}
            merge={24}
            maxDpr={1.5}
            readable
            hoverDiffuse
            tilt={60}
          />
          <div className={benefitStyles.flutedFade} />
        </div>
      </div>
      <div className={styles.pitchInner}>
        <header className={styles.pitchHero}>
          <span className={styles.pitchBadge}>
            <Users size={15} strokeWidth={1.8} aria-hidden="true" />
            {tr("团队协作")}
          </span>
          <TypedTitle text={tr("把积分、人和项目放在同一间工作室")} />
          <p className={styles.pitchLead}>
            {tr("开通即享创建者权限，邀请成员、分配额度，随时协同创作。")}
          </p>
          <div className={styles.pitchActions}>
            <Button type="button" variant="primary" size="lg" className={styles.pitchCta} onClick={() => navigate("/vip", { state: { sheetUp: true, tab: "team" } })}>
              <UseAnimIcon name="tools-crown" size={17} aria-hidden="true" />
              {tr("开通团队会员")}
              <span className={styles.pitchShimmer} aria-hidden="true" />
            </Button>
            <BusinessPopover button placement="top" variant="wecom">
              <UseAnimIcon name="messaging-headset" size={17} aria-hidden="true" />
              {tr("联系商务")}
            </BusinessPopover>
          </div>
        </header>

        <ul className={benefitStyles.grid} aria-label={tr("团队权益")}>
          {BENEFITS.map(({ id, Icon, title, body }, index) => (
            <li key={id} className={benefitStyles.item} style={vars({ "--i": index })}>
              <div className={benefitStyles.card}>
                <span className={benefitStyles.icon} aria-hidden="true">
                  <Icon size={22} strokeWidth={1.6} />
                </span>
                <div className={benefitStyles.copy}>
                  <h2 className={benefitStyles.title}>{tr(title)}</h2>
                  <p className={benefitStyles.body}>{tr(body)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <ModelStrip label={tr("支持的模型")} />
    </div>
  );
}
