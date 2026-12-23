import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Button } from "@/components/arc/button/button";
import { Avatar } from "@/components/arc/avatar/avatar";
import { BusinessPopover } from "@/layout/BusinessPopover";
import benefitStyles from "./PersonalTeamPitch.module.css";
import styles from "./TeamPage.module.css";
import { useTr } from "./teamI18n";

const vars = (values: Record<string, string | number>) => values as CSSProperties;

function PointsScene() {
  return (
    <>
      <svg viewBox="0 0 240 136" aria-hidden="true">
        {[34, 68, 102].map((y, n) => {
          const d = `M65 68C105 68 105 ${y} 146 ${y}`;
          return (
            <g key={y} style={vars({ "--n": n })}>
              <path className={benefitStyles.track} d={d} />
              <path className={benefitStyles.flow} d={d} pathLength={100} strokeWidth={2} />
              <rect className={benefitStyles.budget} x={146} y={y - 5} width={66} height={10} rx={5} />
              <rect className={benefitStyles.budgetFill} x={146} y={y - 5} width={[50, 34, 20][n]} height={10} rx={5} />
            </g>
          );
        })}
        <circle className={benefitStyles.halo} cx={65} cy={68} r={27} />
        <circle className={benefitStyles.pool} cx={65} cy={68} r={27} />
      </svg>
      <span className={benefitStyles.poolIcon}>
        <UseAnimIcon name="money-credits" size={24} hoverPlay={false} />
      </span>
    </>
  );
}

function CollabScene() {
  const tr = useTr();
  return (
    <>
      <svg viewBox="0 0 240 136" aria-hidden="true">
        <path className={benefitStyles.orbit} d="M67 42 173 58 101 102Z" />
      </svg>
      {[
        { name: "旧梦留声机", role: "管理员", x: "28%", y: "31%" },
        { name: "林夏", role: "编辑", x: "72%", y: "43%" },
        { name: "周野", role: "查看", x: "42%", y: "75%" },
      ].map((person, n) => (
        <span
          key={person.role}
          className={benefitStyles.person}
          data-lead={n === 0 || undefined}
          style={vars({ "--x": person.x, "--y": person.y, "--n": n })}
        >
          <Avatar name={person.name} size="sm" />
          {tr(person.role)}
        </span>
      ))}
    </>
  );
}

function StorageScene() {
  return (
    <svg viewBox="0 0 240 136" aria-hidden="true">
      {[2, 1, 0].map((n) => (
        <g key={n} className={benefitStyles.sheet} style={vars({ "--n": n })}>
          <path d="M120 22 184 50 120 78 56 50Z" />
          {n === 0 ? <path className={benefitStyles.sheetLine} d="M96 50 120 60.5M108 44.5 144 60" strokeWidth={2} /> : null}
        </g>
      ))}
    </svg>
  );
}

function PlanScene() {
  return (
    <>
      <svg viewBox="0 0 240 136" aria-hidden="true">
        <defs>
          <linearGradient id="pitch-tier" x1="0" y1="0" x2="0" y2="1">
            <stop className={benefitStyles.tierStop} stopOpacity={0.55} />
            <stop className={benefitStyles.tierStop} offset="1" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        {[92, 68, 42].map((y, n) => (
          <g key={y} style={vars({ "--n": n })}>
            <rect className={benefitStyles.tier} x={48 + n * 52} y={y} width={40} height={136 - y} rx={8} />
            <path className={benefitStyles.tierCap} d={`M${56 + n * 52} ${y}h24`} strokeWidth={2} />
          </g>
        ))}
      </svg>
      <span className={benefitStyles.crown}>
        <UseAnimIcon name="tools-crown" size={22} hoverPlay={false} />
      </span>
    </>
  );
}

/** The card's light follows the pointer; written straight to the element so moving never re-renders. */
function trackPointer(event: PointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  card.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

const BENEFITS: { id: string; Scene: () => ReactNode; hue: number; title: string; body: string }[] = [
  {
    id: "points",
    Scene: PointsScene,
    hue: 155,
    title: "团队积分池",
    body: "统一充值与消耗；共享团队积分，或按项目划独立额度。",
  },
  {
    id: "collab",
    Scene: CollabScene,
    hue: 235,
    title: "多人席位与协作",
    body: "邀请、审核、按项目分配编辑或查看，进度团队内同步。",
  },
  {
    id: "storage",
    Scene: StorageScene,
    hue: 195,
    title: "大容量共享存储",
    body: "项目与资产沉淀复用，回收站与空间统一管理。",
  },
  {
    id: "plan",
    Scene: PlanScene,
    hue: 85,
    title: "团队会员权益",
    body: "席位、存储与积分随档位提升，创建者一处续费扩容。",
  },
];

/** Personal identity: persuade to open a team, don't show the live team console. */
export function PersonalTeamPitch() {
  const tr = useTr();
  const navigate = useNavigate();

  return (
    <div className={styles.pitch} data-fill-pane="">
      <div className={styles.pitchStage} aria-hidden="true" />
      <div className={styles.pitchInner}>
        <header className={styles.pitchHero}>
          <span className={styles.pitchBadge}>
            <span className={styles.pitchBadgeDot} aria-hidden="true" />
            {tr("团队协作")}
          </span>
          <h1 className={styles.pitchTitle}>{tr("把积分、人和项目放在同一间工作室")}</h1>
          <p className={styles.pitchLead}>
            {tr("从一个人到一支团队——开通即享创建者权限，邀成员、设额度、协同出片。")}
          </p>
          <div className={styles.pitchActions}>
            <Button type="button" variant="primary" size="lg" onClick={() => navigate("/vip")}>
              <UseAnimIcon name="tools-crown" size={17} aria-hidden="true" />
              {tr("开通团队会员")}
              <span className={styles.pitchShimmer} aria-hidden="true" />
            </Button>
            <BusinessPopover button placement="top">
              <UseAnimIcon name="messaging-headset" size={17} aria-hidden="true" />
              {tr("联系商务")}
            </BusinessPopover>
          </div>
          <p className={styles.pitchNote}>
            {tr("额度是消费上限，不会从积分里划走；实际能花多少取积分余额与各层额度中的较小值。")}
          </p>
        </header>

        <ul className={benefitStyles.grid} aria-label={tr("团队权益")}>
          {BENEFITS.map(({ id, Scene, hue, title, body }, index) => (
            <li
              key={id}
              className={benefitStyles.card}
              style={vars({ "--i": index, "--hue": hue })}
              onPointerMove={trackPointer}
            >
              <div className={benefitStyles.scene} aria-hidden="true">
                <div className={benefitStyles.stage}>
                  <Scene />
                </div>
              </div>
              <div className={benefitStyles.copy}>
                <h2 className={benefitStyles.title}>{tr(title)}</h2>
                <p className={benefitStyles.body}>{tr(body)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
