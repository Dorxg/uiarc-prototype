import { useMemo, useState } from "react";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import {
  fmt,
  MEMBERS,
  monthUsed,
  TEAM,
  type Member,
  type TeamRole,
} from "./teamData";
import { revokeInvite, useTeamOps } from "./teamOpsStore";
import { MemberNote } from "./MemberNote";
import styles from "./TeamPage.module.css";
import { useTr } from "./teamI18n";

type Props = {
  members?: Member[];
  seatsUsed?: number;
  seatsTotal?: number;
  canManage?: boolean;
};

export function TeamMembers({
  members = MEMBERS,
  seatsUsed: seatsUsedProp,
  seatsTotal = TEAM.seatsTotal,
  canManage = true,
}: Props) {
  const tr = useTr();
  const ops = useTeamOps();
  const seatsUsed = seatsUsedProp ?? ops.seatsUsed;
  const [memberQuery, setMemberQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [roleMap, setRoleMap] = useState<Record<string, TeamRole>>(() =>
    Object.fromEntries(members.map((member) => [member.id, member.role])),
  );
  const [removed, setRemoved] = useState<string[]>([]);

  const seatsFree = Math.max(0, seatsTotal - seatsUsed + removed.length);

  const projectOptions = useMemo(() => {
    const map = new Map<string, string>();
    members.forEach((member) => {
      member.projects.forEach((project) => map.set(project.id, project.name));
    });
    ops.projects.forEach((project) => map.set(project.id, project.name));
    return [...map.entries()].map(([id, name]) => ({ id, name }));
  }, [members, ops.projects]);

  const inviteRows = useMemo(() => {
    if (projectFilter) return [];
    const keyword = memberQuery.trim().toLowerCase();
    return ops.invites.filter((invite) => !keyword || invite.contact.toLowerCase().includes(keyword));
  }, [memberQuery, ops.invites, projectFilter]);

  const memberRows = useMemo(() => {
    const keyword = memberQuery.trim();
    return members
      .filter((member) => !removed.includes(member.id))
      .filter((member) => {
        if (keyword && !member.name.includes(keyword) && !member.id.includes(keyword)) return false;
        if (projectFilter && !member.projects.some((project) => project.id === projectFilter)) return false;
        return true;
      })
      .map((member) => {
        const role = roleMap[member.id] ?? member.role;
        const managesProject = member.projects.some((project) => project.role === "管理员");
        const isOwner = role === "团队创建者";
        const removeTip = isOwner
          ? tr("团队创建者不可移除")
          : managesProject
            ? tr("项目管理员不可移除，请先更换项目管理员")
            : "";
        return { ...member, role, managesProject, removeTip };
      });
  }, [memberQuery, members, projectFilter, removed, roleMap, tr]);

  function handleRemove(memberId: string, blocked: boolean) {
    if (blocked) return;
    if (confirmRemoveId !== memberId) {
      setConfirmRemoveId(memberId);
      window.setTimeout(() => {
        setConfirmRemoveId((current) => (current === memberId ? null : current));
      }, 3000);
      return;
    }
    setConfirmRemoveId(null);
    setRemoved((ids) => [...ids, memberId]);
  }

  function handleRole(memberId: string, next: TeamRole) {
    setRoleMap((map) => ({ ...map, [memberId]: next }));
  }

  return (
    <section className={styles.listPanel} aria-label={tr("团队成员")}>
      <div className={styles.toolBar}>
        <div className={styles.filters}>
          <input
            className={styles.search}
            type="search"
            placeholder={tr("搜索成员姓名")}
            value={memberQuery}
            onChange={(event) => setMemberQuery(event.target.value)}
            aria-label={tr("搜索成员姓名")}
          />
          <select
            className={styles.select}
            aria-label={tr("按项目筛选")}
            value={projectFilter}
            onChange={(event) => setProjectFilter(event.target.value)}
          >
            <option value="">{tr("全部项目")}</option>
            {projectOptions.map((project) => (
              <option key={project.id} value={project.id}>
                {tr(project.name)}
              </option>
            ))}
          </select>
        </div>
        <p className={seatsFree <= 2 ? `${styles.seatsHint} ${styles.factWarn}` : styles.seatsHint}>
          {tr("席位")} <b>{Math.max(0, seatsUsed - removed.length)} / {seatsTotal}</b>
          <em>{tr("还能再加 {0} 人", seatsFree)}</em>
        </p>
      </div>

      <div className={styles.tableCard} role="table" aria-label={tr("团队成员")}>
        <div className={`${styles.tableGrid} ${styles.membersHead}`} role="row">
          <span>{tr("成员")}</span>
          <span>{tr("团队身份")}</span>
          <span>{tr("参与项目")}</span>
          <span>{tr("备注")}</span>
          <span className={styles.num}>{tr("本月消耗")}</span>
          <span className={styles.num}>{tr("累计消耗")}</span>
          <span>{tr("加入时间")}</span>
          <span>{tr("操作")}</span>
        </div>
        {memberRows.length === 0 && inviteRows.length === 0 ? (
          <div className={styles.emptyCell}>{tr("未找到匹配成员")}</div>
        ) : (
          memberRows.map((member) => {
            const confirming = confirmRemoveId === member.id;
            const blocked = !canManage || Boolean(member.removeTip);
            return (
              <div key={member.id} className={`${styles.tableGrid} ${styles.membersRow}`} role="row">
                <span className={styles.memberName}>
                  <Avatar name={tr(member.name)} size="sm" />
                  <span>
                    {tr(member.name)}
                    {member.isSelf ? <span className={styles.you}>{tr("你")}</span> : null}
                  </span>
                </span>
                <span>
                  {member.role === "团队创建者" || !canManage ? (
                    <span className={styles.roleText}>{tr(member.role)}</span>
                  ) : (
                    <select
                      className={`${styles.select} ${styles.roleSelect}`}
                      aria-label={tr("{0} 的团队身份", tr(member.name))}
                      value={member.role === "管理员" ? "管理员" : "成员"}
                      onChange={(event) => handleRole(member.id, event.target.value as TeamRole)}
                    >
                      <option value="管理员">{tr("管理员")}</option>
                      <option value="成员">{tr("成员")}</option>
                    </select>
                  )}
                </span>
                <span className={styles.projectChips}>
                  {member.projects.length === 0 ? (
                    <span className={styles.muted}>{tr("未分配项目")}</span>
                  ) : member.projects.length === 1 ? (
                    <button
                      type="button"
                      className={styles.chipBtn}
                      title={tr("去项目里管理角色和额度")}
                    >
                      {tr(member.projects[0].name)}
                      <i>· {tr(member.projects[0].role)}</i>
                    </button>
                  ) : (
                    <span
                      className={styles.projectSummary}
                      tabIndex={0}
                      aria-label={tr("{0} 参与 {1} 个项目", tr(member.name), member.projects.length)}
                      aria-describedby={`${member.id}-projects-tip`}
                    >
                      <button
                        type="button"
                        className={styles.chipBtn}
                        title={tr("去项目里管理角色和额度")}
                      >
                        {tr(member.projects[0].name)}
                        <i>· {tr(member.projects[0].role)}</i>
                      </button>
                      <span className={styles.projectMore} aria-hidden="true">
                        +{member.projects.length - 1}
                      </span>
                      <span
                        id={`${member.id}-projects-tip`}
                        className={styles.projectTooltip}
                        role="tooltip"
                      >
                        <span className={styles.projectTooltipHead}>{tr("参与 {0} 个项目", member.projects.length)}</span>
                        {member.projects.map((project) => (
                          <span key={`${member.id}-tip-${project.id}`} className={styles.projectTooltipRow}>
                            <span>
                              {tr(project.name)}
                              <i> · {tr(project.role)}</i>
                            </span>
                            <i>{tr("本月 {0}", fmt(project.monthlyUsed))}</i>
                          </span>
                        ))}
                      </span>
                    </span>
                  )}
                </span>
                <span className={styles.noteCell}>
                  <MemberNote memberId={member.id} name={tr(member.name)} canEdit={canManage} />
                </span>
                <span className={styles.num}>{fmt(monthUsed(member))}</span>
                <span className={styles.num}>{fmt(member.totalUsed)}</span>
                <span>{member.joinedAt}</span>
                <span>
                  <button
                    type="button"
                    className={confirming ? `${styles.removeBtn} ${styles.removeConfirm}` : styles.removeBtn}
                    disabled={blocked}
                    title={member.removeTip || undefined}
                    onClick={() => handleRemove(member.id, blocked)}
                  >
                    {confirming ? tr("确认移出") : tr("移出团队")}
                  </button>
                </span>
              </div>
            );
          })
        )}
        {inviteRows.map((invite) => (
          <div key={invite.id} className={`${styles.tableGrid} ${styles.membersRow}`} role="row">
            <span className={styles.memberName}>
              <Avatar name={invite.contact} size="sm" />
              <span>
                {invite.contact}
                <Badge tone="warning" size="sm">
                  {tr("邀请中")}
                </Badge>
              </span>
            </span>
            <span className={styles.roleText}>{tr(invite.role)}</span>
            <span className={styles.muted}>{tr("未分配项目")}</span>
            <span className={styles.muted}>{tr("等待对方接受邀请")}</span>
            <span className={styles.num}>0</span>
            <span className={styles.num}>0</span>
            <span className={styles.muted}>{tr("邀请于 {0}", invite.invitedAt.slice(0, 10))}</span>
            <span>
              <button type="button" className={styles.removeBtn} onClick={() => revokeInvite(invite.id)}>
                {tr("撤销邀请")}
              </button>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
