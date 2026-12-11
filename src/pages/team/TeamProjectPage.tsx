import { useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import {
  MEMBERS,
  creditTone,
  fmt,
  membersOfProject,
  pct,
  TEAM,
  usageOfProject,
  type ProjectMember,
  type ProjectRole,
} from "./teamData";
import { MemberNote } from "./MemberNote";
import { useTeamOps } from "./teamOpsStore";
import styles from "./TeamProjectPage.module.css";
import pageStyles from "./TeamPage.module.css";
import { useTr } from "./teamI18n";

type TabValue = "members" | "usage";

const ROLES: ProjectRole[] = ["管理员", "编辑", "查看"];

function goBackToProjects(navigate: ReturnType<typeof useNavigate>) {
  navigate("/team", { state: { tab: "projects" } });
}

export function TeamProjectPage() {
  const tr = useTr();
  const navigate = useNavigate();
  const { projectId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const tab: TabValue = params.get("tab") === "usage" ? "usage" : "members";
  const [tip, setTip] = useState("");
  const [roleMap, setRoleMap] = useState<Record<string, ProjectRole>>({});
  const [usageMember, setUsageMember] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [added, setAdded] = useState<ProjectMember[]>([]);
  const [pickRole, setPickRole] = useState<Record<string, ProjectRole>>({});

  const ops = useTeamOps();
  const project = ops.projects.find((item) => item.id === projectId);
  const members = useMemo(() => [...membersOfProject(projectId), ...added], [projectId, added]);
  // Team members who are not in this project yet.
  const candidates = useMemo(
    () => MEMBERS.filter((member) => !members.some((item) => item.id === member.id)),
    [members],
  );
  const usage = useMemo(() => usageOfProject(projectId), [projectId]);

  function showTip(message: string) {
    setTip(message);
    window.setTimeout(() => setTip(""), 2400);
  }

  function selectTab(next: TabValue) {
    setParams(next === "members" ? {} : { tab: next }, { replace: true });
  }

  const back = (
    <Button type="button" variant="secondary" size="sm" onClick={() => goBackToProjects(navigate)}>
      <UseAnimIcon name="arrows-chevron-left" size={14} aria-hidden="true" />
      {tr("团队项目")}
    </Button>
  );

  if (!project) {
    return (
      <div className={styles.page}>
        <div className={styles.topbar}>{back}</div>
        <EmptyState
          title={tr("没有找到这个项目")}
          description={tr("它可能已被移除，或链接不正确。")}
          icon={<UseAnimIcon name="documents-folder" size={28} aria-hidden="true" />}
        />
      </div>
    );
  }

  const monthTotal = members.reduce((sum, member) => sum + member.monthlyUsed, 0);
  const independent = project.creditTotal !== undefined && project.creditRemaining !== undefined;
  const quotaTotal = project.creditTotal ?? 0;
  const quotaRemaining = project.creditRemaining ?? 0;
  const quotaUsed = Math.max(0, quotaTotal - quotaRemaining);
  const quotaPercent = quotaTotal ? Math.min(100, (quotaUsed / quotaTotal) * 100) : 0;
  const topSpender = [...members].sort((a, b) => b.monthlyUsed - a.monthlyUsed)[0];

  const usageRows = usageMember ? usage.filter((row) => row.memberId === usageMember) : usage;
  const usageSum = usageRows.reduce((sum, row) => sum + row.points, 0);

  return (
    <div className={styles.page}>
      <div className={styles.topbar}>{back}</div>

      <header className={styles.header}>
        <span className={styles.mark} aria-hidden="true">
          <UseAnimIcon name="documents-folder" size={24} aria-hidden="true" />
        </span>
        <div className={styles.headMain}>
          <div className={styles.headTags}>
            <Badge tone={creditTone(project.creditMode)} size="sm" outline>
              {tr(project.creditMode)}
            </Badge>
            <span className={styles.status} data-on={project.enabled || undefined}>
              {project.enabled ? tr("项目已启用") : tr("项目已关闭")}
            </span>
          </div>
          <h1 className={styles.title}>{tr(project.name)}</h1>
          <p className={styles.sub}>
            {tr("{0} 管理 · 创建于 {1}", tr(project.manager), project.createdAt)}
          </p>
        </div>
        <div className={styles.actions}>
          <Button type="button" variant="secondary" size="md" className={styles.actionSecondary} onClick={() => setAddOpen(true)}>
            <UseAnimIcon name="indicators-plus" size={16} aria-hidden="true" />
            {tr("添加成员")}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            className={styles.actionPrimary}
            onClick={() => navigate("/space")}
          >
            {tr("打开创作空间")}
            <UseAnimIcon name="arrows-arrow-up-right" size={16} aria-hidden="true" />
          </Button>
        </div>
      </header>

      <section className={styles.stats} aria-label={tr("项目概况")}>
        <article className={styles.stat}>
          <p className={styles.statLabel}>{independent ? tr("项目额度") : tr("积分来源")}</p>
          {independent ? (
            <>
              <p className={styles.statValue}>
                {fmt(quotaRemaining)}
                <em> / {fmt(quotaTotal)}</em>
              </p>
              <span
                className={styles.meter}
                role="img"
                aria-label={tr("已用 {0}，剩余 {1}", fmt(quotaUsed), fmt(quotaRemaining))}
              >
                <i style={{ width: `${quotaPercent}%` }} />
              </span>
              <p className={styles.statHint}>{tr("已用 {0} 积分（{1}）", fmt(quotaUsed), pct(quotaUsed, quotaTotal))}</p>
            </>
          ) : (
            <>
              <p className={styles.statValue}>
                {fmt(TEAM.remainingPoints)}
                <em> {tr("积分")}</em>
              </p>
              <p className={styles.statHint}>{tr("与团队共用，不单独设置上限")}</p>
            </>
          )}
        </article>

        <article className={styles.stat}>
          <p className={styles.statLabel}>{tr("本月消耗")}</p>
          <p className={styles.statValue}>
            {fmt(monthTotal)}
            <em> {tr("积分")}</em>
          </p>
          <p className={styles.statHint}>
            {topSpender && topSpender.monthlyUsed > 0
              ? tr("{0} 用得最多（{1}）", tr(topSpender.name), pct(topSpender.monthlyUsed, monthTotal))
              : tr("本月暂无消耗")}
          </p>
        </article>

        <article className={styles.stat}>
          <p className={styles.statLabel}>{tr("项目成员")}</p>
          <p className={styles.statValue}>
            {members.length}
            <em> {tr("人|count")}</em>
          </p>
          <p className={styles.statHint}>
            {tr(
              "{0} 位编辑 · {1} 位只读",
              members.filter((member) => member.role === "编辑").length,
              members.filter((member) => member.role === "查看").length,
            )}
          </p>
        </article>

        <article className={styles.stat}>
          <p className={styles.statLabel}>{tr("人均消耗")}</p>
          <p className={styles.statValue}>
            {fmt(members.length ? Math.round(monthTotal / members.length) : 0)}
            <em> {tr("积分")}</em>
          </p>
          <p className={styles.statHint}>{tr("按项目成员平均")}</p>
        </article>
      </section>

      {tip ? (
        <p className={styles.note} role="status">
          {tip}
        </p>
      ) : null}

      {addOpen ? (
        <div
          className={pageStyles.dialogBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAddOpen(false);
          }}
        >
          <div className={pageStyles.dialog} role="dialog" aria-modal="true" aria-labelledby="project-add-title">
            <h2 id="project-add-title" className={pageStyles.dialogTitle}>
              {tr("添加成员到「{0}」", tr(project.name))}
            </h2>
            <p className={pageStyles.dialogLead}>{tr("从团队成员里选人，并设置他在这个项目里的角色。")}</p>
            {candidates.length === 0 ? (
              <p className={styles.empty}>{tr("团队成员都已在这个项目里了。要邀请新成员，请到团队页操作。")}</p>
            ) : (
              <ul className={styles.pickList}>
                {candidates.map((member) => {
                  const role = pickRole[member.id] ?? "编辑";
                  return (
                    <li key={member.id} className={styles.pickRow}>
                      <span className={styles.person}>
                        <Avatar name={tr(member.name)} size="sm" />
                        <span>{tr(member.name)}</span>
                      </span>
                      <span className={styles.muted}>{tr(member.role)}</span>
                      <select
                        className={styles.select}
                        aria-label={tr("{0} 的项目角色", tr(member.name))}
                        value={role}
                        onChange={(event) =>
                          setPickRole((map) => ({ ...map, [member.id]: event.target.value as ProjectRole }))
                        }
                      >
                        {ROLES.map((item) => (
                          <option key={item} value={item}>
                            {tr(item)}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setAdded((list) => [
                            ...list,
                            {
                              id: member.id,
                              name: member.name,
                              teamRole: member.role,
                              role,
                              isSelf: member.isSelf,
                              joinedAt: member.joinedAt,
                              monthlyUsed: 0,
                            },
                          ]);
                          showTip(tr("已把 {0} 加入「{1}」（{2}）", tr(member.name), tr(project.name), tr(role)));
                        }}
                      >
                        {tr("加入项目")}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className={pageStyles.dialogActions}>
              <Button type="button" variant="secondary" size="md" onClick={() => setAddOpen(false)}>
                {tr("完成")}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <section className={styles.panel}>
        <div className={styles.tabs} role="tablist" aria-label={tr("项目内容")}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "members"}
            className={styles.tab}
            onClick={() => selectTab("members")}
          >
            {tr("成员|tab")}
            <span className={styles.tabCount}>{members.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "usage"}
            className={styles.tab}
            onClick={() => selectTab("usage")}
          >
            {tr("消耗明细")}
            <span className={styles.tabCount}>{usage.length}</span>
          </button>
        </div>

        {tab === "members" ? (
          <div className={styles.table} role="table" aria-label={tr("项目成员")}>
            <div className={`${styles.grid} ${styles.head} ${styles.membersGrid}`} role="row">
              <span>{tr("成员")}</span>
              <span>{tr("项目角色")}</span>
              <span>{tr("团队身份")}</span>
              <span>{tr("备注")}</span>
              <span className={styles.num}>{tr("本月消耗")}</span>
              <span className={styles.num}>{tr("占比")}</span>
              <span>{tr("加入时间")}</span>
            </div>
            {members.map((member) => {
              const role = roleMap[member.id] ?? member.role;
              const locked = member.role === "管理员";
              return (
                <div key={member.id} className={`${styles.grid} ${styles.row} ${styles.membersGrid}`} role="row">
                  <span className={styles.person}>
                    <Avatar name={tr(member.name)} size="sm" />
                    <span>
                      {tr(member.name)}
                      {member.isSelf ? <i className={styles.you}>{tr("你")}</i> : null}
                    </span>
                  </span>
                  <span>
                    {locked ? (
                      <Badge tone="info" size="sm">
                        {tr("管理员")}
                      </Badge>
                    ) : (
                      <select
                        className={styles.select}
                        aria-label={tr("{0} 的项目角色", tr(member.name))}
                        value={role}
                        onChange={(event) => {
                          const next = event.target.value as ProjectRole;
                          setRoleMap((map) => ({ ...map, [member.id]: next }));
                          showTip(tr("已将 {0} 设为「{1}」（原型）", tr(member.name), tr(next)));
                        }}
                      >
                        {ROLES.filter((item) => item !== "管理员").map((item) => (
                          <option key={item} value={item}>
                            {tr(item)}
                          </option>
                        ))}
                      </select>
                    )}
                  </span>
                  <span className={styles.muted}>{tr(member.teamRole)}</span>
                  {/* the viewer is the team creator, so they can annotate any project member */}
                  <span className={styles.noteCell}>
                    <MemberNote memberId={member.id} name={tr(member.name)} canEdit />
                  </span>
                  <span className={styles.num}>{fmt(member.monthlyUsed)}</span>
                  <span className={styles.num}>{pct(member.monthlyUsed, monthTotal)}</span>
                  <span className={styles.muted}>{member.joinedAt}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <>
            <div className={styles.usageBar}>
              <select
                className={styles.select}
                aria-label={tr("按成员筛选")}
                value={usageMember}
                onChange={(event) => setUsageMember(event.target.value)}
              >
                <option value="">{tr("全部成员")}</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {tr(member.name)}
                  </option>
                ))}
              </select>
              <p className={styles.usageSum}>
                {tr("共")} <b>{usageRows.length}</b> {tr("条 · 合计")} <b>{fmt(usageSum)}</b> {tr("积分")}
              </p>
            </div>
            {usageRows.length === 0 ? (
              <p className={styles.empty}>{tr("这个成员本月没有消耗记录")}</p>
            ) : (
              <div className={styles.table} role="table" aria-label={tr("消耗明细")}>
                <div className={`${styles.grid} ${styles.head} ${styles.usageGrid}`} role="row">
                  <span>{tr("时间")}</span>
                  <span>{tr("成员")}</span>
                  <span>{tr("类型")}</span>
                  <span className={styles.num}>{tr("积分")}</span>
                </div>
                {usageRows.map((row) => (
                  <div key={row.id} className={`${styles.grid} ${styles.row} ${styles.usageGrid}`} role="row">
                    <span className={styles.muted}>{row.at}</span>
                    <span>{tr(row.memberName)}</span>
                    <span>{tr(row.kind)}</span>
                    <span className={styles.num}>−{fmt(row.points)}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
