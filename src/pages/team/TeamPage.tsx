import { useState } from "react";
import { useLocation } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Tabs, TabsContent } from "@/components/arc/tabs/tabs";
import { TeamApplications } from "./TeamApplications";
import { TeamBoard } from "./TeamBoard";
import { TeamMembers } from "./TeamMembers";
import { TeamProjects } from "./TeamProjects";
import { NewTeamPanel } from "./NewTeamPanel";
import { useTeamIdentity } from "./teamStore";
import { CreateProjectDialog, QuotaDialog } from "./TeamOpsDialogs";
import { inviteMember, useTeamOps } from "./teamOpsStore";
import {
  APPLICATIONS_SEED,
  fmt,
  MEMBERS,
  pct,
  TEAM,
  type Application,
} from "./teamData";
import styles from "./TeamPage.module.css";
import { useTr } from "./teamI18n";

const TABS = [
  { value: "overview", label: "团队概览", icon: "layouts-layout-grid" },
  { value: "board", label: "运营看板", icon: "metrics-activity" },
  { value: "projects", label: "团队项目", icon: "documents-folder" },
  { value: "members", label: "团队成员", icon: "identity-users" },
  { value: "applications", label: "加入申请", icon: "identity-user-plus" },
] as const;

type TabValue = (typeof TABS)[number]["value"];

const ALLOC_HUES = [250, 150, 60, 320, 200, 25];

function allocColor(index: number) {
  return `oklch(68% 0.15 ${ALLOC_HUES[index % ALLOC_HUES.length]})`;
}

/** Projects carry no explicit type yet, so infer it from the name; unknown names fall back to a folder. */
function projectKindIcon(name: string) {
  if (name.includes("漫")) return "playback-image";
  if (name.includes("短剧") || name.includes("剧")) return "playback-clapperboard";
  if (name.includes("宣传片") || name.includes("片") || name.includes("视频")) return "playback-video";
  return "documents-folder";
}

type DonutSlice = { id: string; color: string; value: number };

/** Donut chart of per-project quota; the center shows the allocated total. */
function AllocDonut({
  slices,
  total,
  centerValue,
  centerLabel,
  ariaLabel,
}: {
  slices: DonutSlice[];
  total: number;
  centerValue: string;
  centerLabel: string;
  ariaLabel: string;
}) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  // A small gap between slices keeps neighbouring colors apart; a lone slice needs none.
  const gap = slices.length > 1 ? 2.5 : 0;
  let offset = 0;
  return (
    <div className={styles.allocChart} role="img" aria-label={ariaLabel}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className={styles.allocTrack} cx="60" cy="60" r={radius} />
        {total > 0 &&
          slices.map((slice) => {
            const length = (slice.value / total) * circumference;
            const dash = Math.max(0, length - gap);
            const start = offset;
            offset += length;
            return (
              <circle
                key={slice.id}
                className={styles.allocArc}
                cx="60"
                cy="60"
                r={radius}
                stroke={slice.color}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-start}
              />
            );
          })}
      </svg>
      <div className={styles.allocCenter} aria-hidden="true">
        <b>{centerValue}</b>
        <span>{centerLabel}</span>
      </div>
    </div>
  );
}

type DialogKind = null | "invite" | "quota" | "create-project";

export function TeamPage() {
  const { activeTeam } = useTeamIdentity();
  // Teams created in the prototype have no members or projects yet, so they get their own empty view.
  if (activeTeam && !activeTeam.seed) return <NewTeamPanel team={activeTeam} />;
  return <SeedTeamPage />;
}

function SeedTeamPage() {
  const tr = useTr();
  const ops = useTeamOps();
  const location = useLocation();
  const [tab, setTab] = useState<TabValue>(() => {
    const wanted = (location.state as { tab?: string } | null)?.tab;
    return TABS.some((item) => item.value === wanted) ? (wanted as TabValue) : "overview";
  });
  const [projectQuery, setProjectQuery] = useState("");
  const [applicationQuery, setApplicationQuery] = useState("");
  const [memberQuery, setMemberQuery] = useState("");
  const [applications, setApplications] = useState<Application[]>(APPLICATIONS_SEED);
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("成员");
  const [inviteMethod, setInviteMethod] = useState("email");
  const [inviteError, setInviteError] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);
  const [actionTip, setActionTip] = useState("");
  const inviteLink = "https://jump.tv/invite/demo-team-8f3a";

  const pendingCount = applications.filter((item) => item.status === "待审核").length;
  const seatsUsed = ops.seatsUsed;
  const seatsFree = ops.seatsFree;
  const pointsUsed = Math.max(0, TEAM.totalPoints - TEAM.remainingPoints);
  const allocProjects = ops.projects.filter((project) => project.creditTotal !== undefined);
  const sharedProjects = ops.projects.filter((project) => project.creditTotal === undefined);
  const colorOf = (id: string) => allocColor(ops.projects.findIndex((project) => project.id === id));
  const storagePct = pct(TEAM.storageUsedGb, TEAM.storageTotalGb);

  function showTip(message: string) {
    setActionTip(message);
    window.setTimeout(() => setActionTip(""), 2400);
  }

  function closeDialog() {
    setDialog(null);
    setInviteError("");
  }

  function copyInviteLink() {
    void navigator.clipboard?.writeText(inviteLink).then(
      () => {
        setLinkCopied(true);
        window.setTimeout(() => setLinkCopied(false), 1800);
        showTip(tr("邀请链接已复制"));
      },
      () => showTip(tr("复制失败，请手动选择链接")),
    );
  }

  function submitInvite() {
    const result = inviteMember(inviteEmail, inviteRole === "管理员" ? "管理员" : "成员");
    if (result === "empty") return setInviteError(tr("请填写邮箱或手机号"));
    if (result === "invalid") return setInviteError(tr("请输入有效的邮箱或手机号"));
    if (result === "duplicate") return setInviteError(tr("这个邮箱或手机号已经邀请过了"));
    if (result === "full") return setInviteError(tr("席位已满，请先升级席位或撤销待接受的邀请"));
    showTip(tr("已邀请 {0} 作为「{1}」，对方接受后占用席位", inviteEmail.trim(), tr(inviteRole)));
    setInviteEmail("");
    setInviteError("");
    closeDialog();
    setTab("members");
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <div className={styles.titleRow}>
            <Avatar name={tr(TEAM.name)} size="md" />
            <div className={styles.titleCopy}>
              <p className={styles.title}>{tr(TEAM.name)}</p>
              <p className={styles.metaText}>{tr("创建人 {0} · 创建于 {1}", tr(TEAM.creator), TEAM.createdAt)}</p>
            </div>
          </div>
        </div>
        <div className={styles.headerActions}>
          {(tab === "overview" || tab === "members") && (
            <Button type="button" variant="secondary" size="md" onClick={() => setDialog("quota")}>
              <UseAnimIcon name="money-dollar-sign" size={16} hoverPlay aria-hidden="true" />
              {tr("额度配置")}
            </Button>
          )}
          {tab === "projects" && (
            <Button type="button" variant="primary" size="md" onClick={() => setDialog("create-project")}>
              <UseAnimIcon name="indicators-plus" size={16} hoverPlay aria-hidden="true" />
              {tr("创建项目")}
            </Button>
          )}
          {tab !== "projects" && tab !== "board" && (
            <Button
              type="button"
              variant={tab === "applications" ? "secondary" : "primary"}
              size="md"
              onClick={() => setDialog("invite")}
            >
              <UseAnimIcon name="identity-user-plus" size={16} hoverPlay aria-hidden="true" />
              {tr("邀请成员")}
            </Button>
          )}
        </div>
      </header>

      {pendingCount > 0 ? (
        <div className={styles.alert} role="status">
          <div className={styles.alertMain}>
            <span className={styles.alertIcon} aria-hidden="true">
              <UseAnimIcon name="indicators-triangle-alert" size={16} hoverPlay aria-hidden="true" />
            </span>
            <div className={styles.alertCopy}>
              <p className={styles.alertTitle}>{tr("待处理")}</p>
              <p className={styles.alertText}>{tr("{0} 条加入申请待审核", pendingCount)}</p>
            </div>
          </div>
          <Button type="button" variant="primary" size="sm" onClick={() => setTab("applications")}>
            {tr("去处理")}
            <UseAnimIcon name="arrows-chevron-right" size={14} hoverPlay aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      {actionTip ? (
        <p className={styles.boardNote} role="status">
          {actionTip}
        </p>
      ) : null}

      <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)} className={styles.tabs}>
        <div className={styles.tabRow}>
          <SegmentedControl
            className={styles.gooeyTabs}
            label={tr("团队模块")}
            value={tab}
            onValueChange={(value) => setTab(value as TabValue)}
            options={TABS.map((item) => ({
              value: item.value,
              label: tr(item.label),
              icon: <UseAnimIcon name={item.icon} size={14} hoverPlay={false} aria-hidden="true" />,
              accessory:
                item.value === "applications" && pendingCount > 0 ? (
                  <span className={styles.tabBadge} aria-label={tr("{0} 条待审核", pendingCount)}>
                    {pendingCount}
                  </span>
                ) : undefined,
            }))}
          />
          {tab === "projects" ? (
            <input
              className={`${styles.search} ${styles.tabSearch}`}
              type="search"
              placeholder={tr("搜索项目名称")}
              value={projectQuery}
              onChange={(event) => setProjectQuery(event.target.value)}
              aria-label={tr("搜索项目名称")}
            />
          ) : null}
          {tab === "members" ? (
            <input
              className={`${styles.search} ${styles.tabSearch}`}
              type="search"
              placeholder={tr("搜索成员姓名")}
              value={memberQuery}
              onChange={(event) => setMemberQuery(event.target.value)}
              aria-label={tr("搜索成员姓名")}
            />
          ) : null}
          {tab === "applications" ? (
            <input
              className={`${styles.search} ${styles.tabSearch}`}
              type="search"
              placeholder={tr("搜索申请人 / 项目")}
              value={applicationQuery}
              onChange={(event) => setApplicationQuery(event.target.value)}
              aria-label={tr("搜索申请人或项目")}
            />
          ) : null}
        </div>

        <TabsContent value="overview" className={styles.panel}>
          <section className={styles.pointsHero} aria-label={tr("团队积分与项目额度")}>
            <div className={styles.pointsPane}>
              <div className={styles.paneHead}>
                <p className={styles.paneLabel}>{tr("剩余可用积分")}</p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const blob = new Blob(
                      [`${tr("团队,周期,剩余积分,已使用")}\n${tr(TEAM.name)},${tr("本月")},${TEAM.remainingPoints},${pointsUsed}\n`],
                      { type: "text/csv;charset=utf-8" },
                    );
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "team-ledger-demo.csv";
                    a.click();
                    URL.revokeObjectURL(url);
                    showTip(tr("已下载台账 CSV（原型）"));
                  }}
                >
                  <UseAnimIcon name="nature-cloud-download" size={14} hoverPlay aria-hidden="true" />
                  {tr("导出台账")}
                </Button>
              </div>
              <div className={styles.pointsValueRow}>
                <p className={styles.pointsValue}>
                  <span className={styles.pointsNum}>{fmt(TEAM.remainingPoints)}</span>
                  <span className={styles.pointsUnit}>{tr("积分")}</span>
                </p>
                <Button type="button" variant="primary" size="sm">
                  <UseAnimIcon name="money-dollar-sign" size={14} hoverPlay aria-hidden="true" />
                  {tr("购买积分")}
                </Button>
              </div>
              <div
                className={styles.meter}
                role="meter"
                aria-label={tr("本周期积分使用进度")}
                aria-valuemin={0}
                aria-valuemax={TEAM.totalPoints}
                aria-valuenow={pointsUsed}
              >
                <div className={styles.meterLabels}>
                  <span>
                    {tr("已使用")} <b>{fmt(pointsUsed)}</b>
                  </span>
                  <span>
                    {tr("本周期合计")} <b>{fmt(TEAM.totalPoints)}</b>
                  </span>
                </div>
                <div className={styles.meterTrack}>
                  <i
                    className={styles.meterFill}
                    style={{ width: `${Math.min(100, (pointsUsed / TEAM.totalPoints) * 100).toFixed(2)}%` }}
                  />
                </div>
              </div>
            </div>
            <div className={styles.pointsPane}>
              <div className={styles.paneHead}>
                <p className={styles.paneLabel}>{tr("项目额度")}</p>
                <Button type="button" variant="secondary" size="sm" onClick={() => setDialog("quota")}>
                  {tr("配置项目额度")}
                </Button>
              </div>

              <div className={styles.quotaGroup}>
                <div className={styles.allocBody}>
                  <AllocDonut
                    slices={allocProjects.map((project) => ({
                      id: project.id,
                      color: colorOf(project.id),
                      value: project.creditTotal!,
                    }))}
                    total={ops.allocatedQuota}
                    centerValue={fmt(ops.allocatedQuota)}
                    centerLabel={tr("已划额度")}
                    ariaLabel={tr("已划给项目 {0}", fmt(ops.allocatedQuota))}
                  />
                  <ul className={styles.allocList} aria-label={tr("各项目额度")}>
                    {allocProjects.map((project) => (
                      <li key={project.id} className={styles.allocRow}>
                        <span className={styles.allocDot} style={{ background: colorOf(project.id) }} aria-hidden="true" />
                        <UseAnimIcon name={projectKindIcon(project.name)} size={14} hoverPlay={false} className={styles.allocKind} aria-hidden="true" />
                        <span className={styles.allocName}>{tr(project.name)}</span>
                        <span className={styles.allocFig}>
                          {fmt(project.creditTotal!)}
                          <em>{pct(project.creditTotal!, ops.allocatedQuota)}</em>
                        </span>
                      </li>
                    ))}
                    {sharedProjects.map((project) => (
                      <li key={project.id} className={styles.allocRow} data-shared>
                        <span className={styles.allocDot} data-shared aria-hidden="true" />
                        <UseAnimIcon name={projectKindIcon(project.name)} size={14} hoverPlay={false} className={styles.allocKind} aria-hidden="true" />
                        <span className={styles.allocName}>{tr(project.name)}</span>
                        <span className={styles.allocFig}>{tr("共享积分池 · 不占额度")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

            </div>
            <div className={styles.pointsPane}>
                <div className={styles.paneHead}>
                  <p className={styles.paneLabel}>{tr("团队会员")}</p>
                  <Button type="button" variant="secondary" size="sm">
                    {tr("续费")}
                  </Button>
                </div>
                <ul className={styles.quotaList}>
                  <li>
                    <span>{tr("套餐")}</span>
                    <span className={styles.planFig}>
                      <Badge tone="info" size="sm">
                        {tr(TEAM.plan)}
                      </Badge>
                    </span>
                  </li>
                  <li>
                    <span>{tr("席位")}</span>
                    <span className={styles.planFig}>
                      <span
                        className={styles.seatMeter}
                        data-warn={seatsFree <= 2 || undefined}
                        role="img"
                        aria-label={tr("已用 {0} 席，共 {1} 席，还能再加 {2} 人", seatsUsed, TEAM.seatsTotal, seatsFree)}
                      >
                        <i style={{ width: `${(seatsUsed / TEAM.seatsTotal) * 100}%` }} />
                      </span>
                      <span className={styles.quotaFig}>
                        <b>
                          {seatsUsed} / {TEAM.seatsTotal}
                        </b>
                      </span>
                    </span>
                  </li>
                  <li>
                    <span>{tr("会员到期")}</span>
                    <span className={styles.planFig}>
                      <span className={styles.quotaFig}>
                        <b>{TEAM.subscriptionDate}</b>
                      </span>
                      <span
                        className={
                          TEAM.subscriptionDaysLeft <= 30 ? `${styles.metaText} ${styles.metaWarn}` : styles.metaText
                        }
                      >
                        {tr("还剩")} <b>{TEAM.subscriptionDaysLeft}</b> {tr("天")}
                      </span>
                    </span>
                  </li>
                </ul>
            </div>
          <section className={styles.storage} aria-label={tr("团队存储空间")}>
            <div className={styles.storageHead}>
              <h2 className={styles.sectionTitle}>{tr("存储空间")}</h2>
              <div className={styles.storageActions}>
                <Button type="button" variant="primary" size="sm">
                  {tr("升级空间")}
                </Button>
                <Button type="button" variant="secondary" size="sm">
                  <UseAnimIcon name="code-server" size={14} hoverPlay aria-hidden="true" />
                  {tr("管理文件")}
                </Button>
              </div>
            </div>
            <div className={styles.storageSummary}>
              <span className={styles.storageUsed}>{TEAM.storageUsedLabel}</span>
              <span className={styles.storageTotal}>{tr("已使用 · 共 {0}", TEAM.storageTotalLabel)}</span>
              <span className={styles.storageFree}>
                {tr("剩余 {0} TB · 已用 {1}", (TEAM.storageTotalGb - TEAM.storageUsedGb) / 1000, storagePct)}
              </span>
            </div>
            <div
              className={styles.storageBar}
              role="img"
              aria-label={tr("已使用 {0}，共 {1}", TEAM.storageUsedLabel, TEAM.storageTotalLabel)}
            >
              <span className={styles.storageUsedFill} style={{ width: `${(TEAM.storageUsedGb / TEAM.storageTotalGb) * 100}%` }} />
            </div>
          </section>
          </section>

        </TabsContent>

        <TabsContent value="board" className={`${styles.panel} ${styles.boardPanelShell}`}>
          <TeamBoard />
        </TabsContent>

        <TabsContent value="projects" className={styles.panel}>
          <TeamProjects query={projectQuery} onQueryChange={setProjectQuery} />
        </TabsContent>

        <TabsContent value="members" className={styles.panel}>
          <TeamMembers query={memberQuery} />
        </TabsContent>

        <TabsContent value="applications" className={styles.panel}>
          <TeamApplications applications={applications} onChange={setApplications} query={applicationQuery} />
        </TabsContent>
      </Tabs>

      {dialog ? (
        <div
          className={styles.dialogBackdrop}
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          {dialog === "invite" ? (
            <div
              className={`${styles.dialog} ${styles.inviteDialog}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="team-invite-title"
            >
              <div className={styles.inviteHead}>
                <span className={styles.inviteIcon} aria-hidden="true">
                  <UseAnimIcon name="identity-user-plus" size={18} hoverPlay aria-hidden="true" />
                </span>
                <div>
                  <h2 id="team-invite-title" className={styles.dialogTitle}>
                    {tr("邀请成员")}
                  </h2>
                  <p className={styles.dialogLead}>{tr("把同事加入团队，一起在项目里协作。")}</p>
                </div>
              </div>

              <div className={styles.inviteContext}>
                <div className={styles.avatarStack} aria-hidden="true">
                  {MEMBERS.slice(0, 4).map((member) => (
                    <Avatar key={member.id} name={tr(member.name)} size="sm" />
                  ))}
                </div>
                <p>
                  {tr("席位已用")} <b>{seatsUsed} / {TEAM.seatsTotal}</b> · {tr("还能再加 {0} 人", seatsFree)}
                </p>
              </div>

              <SegmentedControl
                label={tr("邀请方式")}
                fullWidth
                value={inviteMethod}
                onValueChange={setInviteMethod}
                options={[
                  { value: "email", label: tr("邮箱 / 手机号") },
                  { value: "link", label: tr("邀请链接") },
                ]}
              />

              {inviteMethod === "email" ? (
                <div className={styles.dialogField}>
                  <label htmlFor="team-invite-email">{tr("邮箱 / 手机号")}</label>
                  <input
                    id="team-invite-email"
                    type="text"
                    value={inviteEmail}
                    placeholder="name@studio.com"
                    aria-invalid={inviteError ? true : undefined}
                    onChange={(event) => {
                      setInviteEmail(event.target.value);
                      setInviteError("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") submitInvite();
                    }}
                  />
                  {inviteError ? <p className={styles.fieldError}>{inviteError}</p> : null}
                </div>
              ) : (
                <div className={styles.linkCard}>
                  <div className={styles.linkBody}>
                    <label htmlFor="team-invite-link">{tr("分享给同事，对方打开即可申请加入")}</label>
                    <input id="team-invite-link" type="text" readOnly value={inviteLink} />
                  </div>
                  <Button type="button" variant="secondary" size="sm" onClick={copyInviteLink}>
                    {linkCopied ? tr("已复制") : tr("复制")}
                  </Button>
                </div>
              )}

              <div className={styles.dialogField}>
                <span className={styles.fieldLabel}>{tr("团队身份")}</span>
                <SegmentedControl
                  label={tr("团队身份")}
                  fullWidth
                  value={inviteRole}
                  onValueChange={setInviteRole}
                  options={[
                    { value: "成员", label: tr("成员") },
                    { value: "管理员", label: tr("管理员") },
                  ]}
                />
                <p className={styles.roleHint}>
                  {inviteRole === "管理员"
                    ? tr("可邀请成员、配置额度，并管理全部项目。")
                    : tr("可参与已分配的项目，在额度内使用积分。")}
                </p>
              </div>

              <div className={styles.dialogActions}>
                <Button type="button" variant="secondary" size="md" onClick={closeDialog}>
                  {tr("取消")}
                </Button>
                {inviteMethod === "email" ? (
                  <Button type="button" variant="primary" size="md" onClick={submitInvite}>
                    {tr("发送邀请")}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => {
                      showTip(tr("已生成邀请链接（原型）"));
                      closeDialog();
                    }}
                  >
                    {tr("完成")}
                  </Button>
                )}
              </div>
            </div>
          ) : null}

          {dialog === "quota" ? <QuotaDialog onClose={closeDialog} onSaved={showTip} /> : null}

          {dialog === "create-project" ? (
            <CreateProjectDialog
              onClose={closeDialog}
              onCreated={(message) => {
                showTip(message);
                setTab("projects");
              }}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
