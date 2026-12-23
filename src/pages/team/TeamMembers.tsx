import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { useLocale } from "@/i18n/LocaleProvider";
import { allProjectFiles, useExtraFiles } from "@/pages/space/spaceFileStore";
import { FILE_KIND_ICON } from "@/pages/space/spaceData";
import { findSeedTeamProject } from "@/pages/space/teamSpace";
import { useWorkspace } from "@/pages/space/useWorkspace";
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
import { Button } from "@/components/arc/button/button";
import styles from "./TeamPage.module.css";
import { Select } from "@/components/arc/select/select";
import { useTr } from "./teamI18n";

type Props = {
  members?: Member[];
  seatsUsed?: number;
  seatsTotal?: number;
  canManage?: boolean;
  query: string;
  /** Where the filter goes: the page's tab row, beside the search. */
  toolbarSlot: HTMLElement | null;
};

export function TeamMembers({
  members = MEMBERS,
  seatsUsed: seatsUsedProp,
  seatsTotal = TEAM.seatsTotal,
  canManage = true,
  query: memberQuery,
  toolbarSlot,
}: Props) {
  const tr = useTr();
  const navigate = useNavigate();
  const { locale } = useLocale();
  const workspace = useWorkspace();
  const extraFiles = useExtraFiles();
  const ops = useTeamOps();
  const seatsUsed = seatsUsedProp ?? ops.seatsUsed;
  const [projectFilter, setProjectFilter] = useState("");
  const [filesProjectId, setFilesProjectId] = useState<string | null>(null);
  const [filesProjectName, setFilesProjectName] = useState("");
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

  const filesProject =
    (filesProjectId &&
      (workspace.projects.find((project) => project.id === filesProjectId) ??
        workspace.projects.find((project) => project.name.zh === filesProjectName) ??
        findSeedTeamProject(filesProjectId))) ||
    null;
  const projectFiles = filesProject ? allProjectFiles(filesProject, extraFiles) : [];

  function openProjectFiles(projectId: string, projectName: string) {
    setFilesProjectId(projectId);
    setFilesProjectName(projectName);
  }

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
      {toolbarSlot
        ? createPortal(
            <Select
              className={styles.select}
              aria-label={tr("按项目筛选")}
              value={projectFilter}
              onValueChange={(next) => setProjectFilter(next)}
              options={[
                { value: "", label: tr("全部项目") },
                ...projectOptions.map((project) => ({ value: project.id, label: tr(project.name) })),
              ]}
            />,
            toolbarSlot,
          )
        : null}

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
                    <Select
                      className={`${styles.select} ${styles.roleSelect}`}
                      aria-label={tr("{0} 的团队身份", tr(member.name))}
                      value={member.role === "管理员" ? "管理员" : "成员"}
                      onValueChange={(next) => handleRole(member.id, next)}
                      options={[
                        { value: "管理员", label: tr("管理员") },
                        { value: "成员", label: tr("成员") },
                      ]}
                    />
                  )}
                </span>
                <span className={styles.projectChips}>
                  {member.projects.length === 0 ? (
                    <span className={styles.muted}>{tr("未分配项目")}</span>
                  ) : member.projects.length === 1 ? (
                    <button
                      type="button"
                      className={styles.chipBtn}
                      title={tr("查看项目文件")}
                      onClick={() => openProjectFiles(member.projects[0].id, member.projects[0].name)}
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
                        onClick={() => openProjectFiles(member.projects[0].id, member.projects[0].name)}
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
                          <button
                            key={`${member.id}-tip-${project.id}`}
                            type="button"
                            className={styles.projectTooltipRow}
                            onClick={() => openProjectFiles(project.id, project.name)}
                          >
                            <span>
                              {tr(project.name)}
                              <i> · {tr(project.role)}</i>
                            </span>
                          </button>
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
                  <Button
                    type="button"
                    variant={confirming ? "danger" : "secondary"}
                    size="sm"
                    disabled={blocked}
                    title={member.removeTip || undefined}
                    onClick={() => handleRemove(member.id, blocked)}
                  >
                    {confirming ? tr("确认移出") : tr("移出团队")}
                  </Button>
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
              <Button type="button" variant="secondary" size="sm" onClick={() => revokeInvite(invite.id)}>
                {tr("撤销邀请")}
              </Button>
            </span>
          </div>
        ))}
        <div className={styles.tableFoot} role="row">
          <span role="cell" className={seatsFree <= 2 ? `${styles.seatsHint} ${styles.factWarn}` : styles.seatsHint}>
            {tr("席位")} <b>{Math.max(0, seatsUsed - removed.length)} / {seatsTotal}</b>
            <em>{tr("还能再加 {0} 人", seatsFree)}</em>
          </span>
        </div>
      </div>

      {filesProjectId ? (
        <div
          className={styles.dialogBackdrop}
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setFilesProjectId(null);
          }}
        >
          <div className={`${styles.dialog} ${styles.filesDialog}`} role="dialog" aria-modal="true" aria-labelledby="team-project-files-title">
            <h2 id="team-project-files-title" className={styles.dialogTitle}>
              {tr(filesProjectName)}
            </h2>
            <p className={styles.dialogLead}>{tr("项目文件")}</p>
            {projectFiles.length === 0 ? (
              <p className={styles.dialogLead}>{tr("这个项目还没有文件")}</p>
            ) : (
              <ul className={styles.fileList}>
                {projectFiles.map((file) => (
                  <li key={file.id}>
                    <button
                      type="button"
                      className={styles.fileRow}
                      onClick={() => navigate(`/space/${filesProject?.id ?? filesProjectId}/files/${file.id}`)}
                    >
                      <UseAnimIcon name={FILE_KIND_ICON[file.kind]} size={16} aria-hidden="true" />
                      <span>{locale.startsWith("zh") ? file.name.zh : file.name.en}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className={styles.dialogActions}>
              <Button type="button" variant="secondary" size="md" onClick={() => setFilesProjectId(null)}>
                {tr("关闭")}
              </Button>
              {filesProject ? (
                <Button type="button" variant="primary" size="md" onClick={() => navigate(`/space/${filesProject.id}`)}>
                  {tr("打开项目")}
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
