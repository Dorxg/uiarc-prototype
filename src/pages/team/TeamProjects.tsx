import { Fragment, useEffect, useMemo, useRef, useState, type ChangeEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import * as Popover from "@radix-ui/react-popover";
import { Menu, MenuContent, MenuItem, MenuItemIcon, MenuSeparator, MenuTrigger } from "@ui-sdk/react/menu";
import { toast } from "@/components/arc/toast/toast";
import { Link, useNavigate } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { MEMBERS, TEAM, creditLineText, creditTone, projectCoverSrc, projectManagers, type CreditMode, type Project } from "./teamData";
import { ProjectDetailsDialog, RenameProjectDialog, coverDataUrl } from "./TeamProjectDialogs";
import { updateTeamProject, useTeamOps } from "./teamOpsStore";
import styles from "./TeamPage.module.css";
import { Select } from "@/components/arc/select/select";
import { useTr } from "./teamI18n";

const MODE_FILTERS: { value: "" | CreditMode; label: string }[] = [
  { value: "", label: "全部模式" },
  { value: "独立额度", label: "独立额度" },
  { value: "团队共享积分", label: "团队共享积分" },
];

type ProjectView = "list" | "grid";

const VIEW_KEY = "uiarc-team-project-view";

const VIEWS: { value: ProjectView; label: string; icon: "layouts-layout-list" | "layouts-layout-grid" }[] = [
  { value: "list", label: "列表", icon: "layouts-layout-list" },
  { value: "grid", label: "卡片", icon: "layouts-layout-grid" },
];

function readView(): ProjectView {
  try {
    return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "list";
  } catch {
    return "list";
  }
}

function QuotaRing({ project }: { project: Project }) {
  const total = project.creditTotal ?? TEAM.totalPoints;
  const remaining = project.creditRemaining ?? TEAM.remainingPoints;
  const used = total > 0 ? Math.max(0, Math.min(1, 1 - remaining / total)) : 0;
  const radius = 10;
  const circ = 2 * Math.PI * radius;
  return (
    <svg className={styles.projectQuotaRing} viewBox="0 0 28 28" aria-hidden="true">
      <circle className={styles.projectQuotaTrack} cx="14" cy="14" r={radius} />
      <circle
        className={styles.projectQuotaFill}
        cx="14"
        cy="14"
        r={radius}
        strokeDasharray={`${circ * used} ${circ}`}
      />
    </svg>
  );
}

type Props = {
  projects?: Project[];
  /** When provided, search lives in the page tab row instead of this toolbar. */
  query: string;
  /** Where the count, view switch and filter go: the page's tab row, beside the search. */
  toolbarSlot: HTMLElement | null;
  onInvite?: (projectId: string) => void;
};

function projectParticipants(project: Project): { name: string; role: string }[] {
  const fromTeam = MEMBERS.flatMap((member) => {
    const hit = member.projects.find((item) => item.id === project.id);
    return hit ? [{ name: member.name, role: hit.role }] : [];
  });
  if (fromTeam.length > 0) return fromTeam;
  return projectManagers(project).map((name) => ({ name, role: "管理员" }));
}

function ProjectMemberList({
  project,
  tr,
  maxVisible = 5,
}: {
  project: Project;
  tr: (text: string, ...args: (string | number)[]) => string;
  maxVisible?: number;
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const members = projectParticipants(project);
  const shown = members.slice(0, maxVisible);
  const rest = members.length - shown.length;

  function hover(next: boolean) {
    return (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setOpen(next), next ? 100 : 160);
    };
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        type="button"
        className={styles.managerGroup}
        aria-label={`${tr("参与成员")}: ${members.map((item) => tr(item.name)).join(", ")}`}
        onPointerEnter={hover(true)}
        onPointerLeave={hover(false)}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setOpen(true);
        }}
      >
        <span className={styles.avatarStack}>
          {shown.map((item) => (
            <Avatar key={item.name} name={tr(item.name)} size="md" />
          ))}
          {rest > 0 ? <span className={styles.avatarOverflow}>+{rest}</span> : null}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className={styles.managerCard}
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          aria-label={tr("参与成员")}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onPointerEnter={hover(true)}
          onPointerLeave={hover(false)}
          onClick={(event) => event.stopPropagation()}
        >
          <p className={styles.managerCardTitle}>
            {tr("参与成员")} <span>{members.length}</span>
          </p>
          <ul className={styles.managerCardList}>
            {members.map((item) => (
              <li key={item.name}>
                <Avatar name={tr(item.name)} size="sm" />
                <span className={styles.managerCardName}>{tr(item.name)}</span>
                <span className={styles.managerCardRole}>{tr(item.role)}</span>
              </li>
            ))}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function ManagerList({
  project,
  tr,
  maxVisible = 3,
}: {
  project: Project;
  tr: (text: string, ...args: (string | number)[]) => string;
  maxVisible?: number;
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const managers = projectManagers(project);
  const shown = managers.slice(0, maxVisible);
  const rest = managers.length - shown.length;

  function hover(next: boolean) {
    return (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setOpen(next), next ? 100 : 160);
    };
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        type="button"
        className={styles.managerGroup}
        aria-label={`${tr("项目管理员")}: ${managers.map((name) => tr(name)).join(", ")}`}
        onPointerEnter={hover(true)}
        onPointerLeave={hover(false)}
        onClick={(event) => {
          // Hover already opened the list, so a click must not toggle it shut.
          event.preventDefault();
          event.stopPropagation();
          setOpen(true);
        }}
      >
        <span className={styles.avatarStack}>
          {shown.map((name) => (
            <Avatar key={name} name={tr(name)} size="sm" />
          ))}
          {rest > 0 ? <span className={styles.avatarOverflow}>+{rest}</span> : null}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className={styles.managerCard}
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          aria-label={tr("项目管理员")}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onPointerEnter={hover(true)}
          onPointerLeave={hover(false)}
          onClick={(event) => event.stopPropagation()}
        >
          <p className={styles.managerCardTitle}>
            {tr("项目管理员")} <span>{managers.length}</span>
          </p>
          <ul className={styles.managerCardList}>
            {managers.map((name) => {
              const role = MEMBERS.find((member) => member.name === name)?.role;
              return (
                <li key={name}>
                  <Avatar name={tr(name)} size="sm" />
                  <span className={styles.managerCardName}>{tr(name)}</span>
                  {role ? <span className={styles.managerCardRole}>{tr(role)}</span> : null}
                </li>
              );
            })}
          </ul>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

type ProjectMenuItem = { value: string; label: string; icon: string; onSelect: () => void };

function ProjectMoreMenu({ label, groups }: { label: string; groups: ProjectMenuItem[][] }) {
  return (
    <Menu>
      <MenuTrigger className={styles.iconBtn} aria-label={label}>
        <UseAnimIcon name="indicators-more" size={16} hoverPlay={false} aria-hidden="true" />
      </MenuTrigger>
      <MenuContent className={styles.menuPopover} side="bottom" align="end" sideOffset={6}>
        {groups.map((items, index) => (
          <Fragment key={items[0].value}>
            {index > 0 ? <MenuSeparator className={styles.menuSep} /> : null}
            {items.map((item) => (
              <MenuItem key={item.value} value={item.value} className={styles.menuItem} onSelect={item.onSelect}>
                <MenuItemIcon className={styles.menuIcon}>
                  <UseAnimIcon name={item.icon} size={16} />
                </MenuItemIcon>
                {item.label}
              </MenuItem>
            ))}
          </Fragment>
        ))}
      </MenuContent>
    </Menu>
  );
}

export function TeamProjects({ projects: projectsProp, query, toolbarSlot, onInvite }: Props) {
  const tr = useTr();
  const ops = useTeamOps();
  const projects = projectsProp ?? ops.projects;
  const navigate = useNavigate();
  const [view, setView] = useState<ProjectView>(readView);
  const [dialog, setDialog] = useState<{ kind: "rename" | "details"; project: Project } | null>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const coverTarget = useRef<Project | null>(null);
  const [mode, setMode] = useState<"" | CreditMode>("");

  const rows = useMemo(() => {
    const keyword = query.trim();
    return projects.filter((project) => {
      if (mode && project.creditMode !== mode) return false;
      if (
        keyword &&
        !project.name.includes(keyword) &&
        !projectManagers(project).some((name) => name.includes(keyword))
      ) {
        return false;
      }
      return true;
    });
  }, [mode, projects, query]);

  function changeView(next: ProjectView) {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* ignore */
    }
  }

  async function onCoverPicked(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const target = coverTarget.current;
    event.target.value = "";
    coverTarget.current = null;
    if (!file || !target) return;
    try {
      updateTeamProject(target.id, { cover: await coverDataUrl(file) });
      toast.success(tr("已更新「{0}」的封面", tr(target.name)));
    } catch {
      toast.error(tr("请选择一张图片作为封面"));
    }
  }

  function menuGroups(project: Project): ProjectMenuItem[][] {
    const notify = (action: string) => toast(tr("「{0}」· {1}（原型）", tr(project.name), tr(action)));
    const href = `/team/projects/${project.id}`;
    return [
      [
        { value: "open", label: tr("进入项目"), icon: "documents-folder", onSelect: () => navigate(href) },
        { value: "usage", label: tr("消耗明细"), icon: "metrics-activity", onSelect: () => navigate(`${href}?tab=usage`) },
        {
          value: "invite",
          label: tr("邀请成员"),
          icon: "identity-user-plus",
          onSelect: () => (onInvite ? onInvite(project.id) : notify("邀请成员")),
        },
      ],
      [
        {
          value: "rename",
          label: tr("重命名"),
          icon: "documents-file-pen-line",
          onSelect: () => setDialog({ kind: "rename", project }),
        },
        {
          value: "cover",
          label: tr("修改封面"),
          icon: "playback-image",
          onSelect: () => {
            coverTarget.current = project;
            coverInput.current?.click();
          },
        },
        {
          value: "details",
          label: tr("详情"),
          icon: "documents-file-text",
          onSelect: () => setDialog({ kind: "details", project }),
        },
      ],
      [
        { value: "settings", label: tr("项目设置"), icon: "tools-settings", onSelect: () => notify("项目设置") },
        { value: "export", label: tr("导出消耗"), icon: "nature-cloud-download", onSelect: () => notify("导出消耗") },
      ],
    ];
  }

  return (
    <section className={styles.listPanel} aria-label={tr("团队项目")}>
      {toolbarSlot
        ? createPortal(
            <>
              <p className={styles.toolMeta}>
                {tr("共")} <b>{rows.length}</b> {tr("个项目")}
              </p>
              <SegmentedControl
                label={tr("项目视图")}
                value={view}
                onValueChange={(next) => changeView(next as ProjectView)}
                options={VIEWS.map((item) => ({
                  value: item.value,
                  ariaLabel: tr(item.label),
                  icon: <UseAnimIcon name={item.icon} size={16} hoverPlay={false} aria-hidden="true" />,
                }))}
              />
              <Select
                className={styles.select}
                aria-label={tr("积分模式")}
                value={mode}
                onValueChange={(next) => setMode(next)}
                options={MODE_FILTERS.map((item) => ({ value: item.value, label: tr(item.label) }))}
              />
            </>,
            toolbarSlot,
          )
        : null}

      {projects.length === 0 ? (
        <EmptyState
          title={tr("开启团队创作")}
          description={tr("创建项目后，即可配置积分、邀请成员并开始协同创作。")}
          icon={<UseAnimIcon name="documents-folder" size={28} hoverPlay aria-hidden="true" />}
          action={
            <Button type="button" variant="primary" size="md">
              <UseAnimIcon name="indicators-plus" size={16} hoverPlay aria-hidden="true" />
              {tr("创建项目")}
            </Button>
          }
        />
      ) : rows.length === 0 ? (
        <div className={styles.emptyCell}>{tr("没有符合筛选的项目")}</div>
      ) : view === "list" ? (
        <div className={styles.tableCard}>
          <div className={styles.tableScroll}>
            <table className={`${styles.appTable} ${styles.projectTable}`}>
              <thead>
                <tr>
                  <th>{tr("项目")}</th>
                  <th>{tr("项目状态")}</th>
                  <th>{tr("积分额度")}</th>
                  <th>{tr("参与成员")}</th>
                  <th>{tr("项目管理员")}</th>
                  <th>{tr("创建时间")}</th>
                  <th className={styles.projectTableActionsHead}>{tr("操作")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((project) => (
                  <tr
                    key={project.id}
                    className={`${styles.appRow} ${styles.projectTableRow}`}
                    onClick={() => navigate(`/team/projects/${project.id}`)}
                  >
                    <td>
                      <div className={styles.projectTableNameCell}>
                        <span className={styles.projectThumb}>
                          <img src={projectCoverSrc(project)} alt="" loading="lazy" />
                        </span>
                        <div className={styles.projectNameRow}>
                          <Link
                            className={`${styles.projectName} ${styles.projectTableLink}`}
                            to={`/team/projects/${project.id}`}
                            onClick={(event) => event.stopPropagation()}
                          >
                            {tr(project.name)}
                          </Link>
                          <Badge tone={creditTone(project.creditMode)} size="sm" outline>
                            {tr(project.creditMode)}
                          </Badge>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge tone={project.enabled ? "success" : "neutral"} size="sm" dot pill>
                        {project.enabled ? tr("已启用") : tr("已关闭")}
                      </Badge>
                    </td>
                    <td>
                      <div className={styles.projectMeta}>
                        <QuotaRing project={project} />
                        <span>{creditLineText(project, tr)}</span>
                      </div>
                    </td>
                    <td>{tr("{0} 人", project.memberCount)}</td>
                    <td>
                      <ManagerList project={project} tr={tr} maxVisible={3} />
                    </td>
                    <td className={styles.projectTableDate}>{project.createdAt}</td>
                    {/* Menu items render in a portal but still bubble to the row through React. */}
                    <td onClick={(event) => event.stopPropagation()}>
                      <div className={styles.projectTableActions}>
                        <ProjectMoreMenu
                          label={tr("{0} 更多操作", tr(project.name))}
                          groups={menuGroups(project)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <ul className={styles.projectList} data-view={view}>
          {rows.map((project) => (
            <li
              key={project.id}
              className={`${styles.projectCard} ${styles.projectCardLink}`}
              onClick={() => navigate(`/team/projects/${project.id}`)}
            >
              <div className={styles.projectCover}>
                <img src={projectCoverSrc(project)} alt="" loading="lazy" />
                <span className={styles.projectCoverModeBadge}>{tr(project.creditMode)}</span>
                <span className={styles.projectCoverBadge}>
                  <Badge tone={project.enabled ? "success" : "neutral"} size="sm" dot pill>
                    {project.enabled ? tr("已启用") : tr("已关闭")}
                  </Badge>
                </span>
              </div>
              <div className={styles.projectTop}>
                <div className={styles.projectIdentity}>
                  <div>
                    <div className={styles.projectNameRow}>
                      <Link
                        className={`${styles.projectName} ${styles.projectTableLink}`}
                        to={`/team/projects/${project.id}`}
                        onClick={(event) => event.stopPropagation()}
                      >
                        {tr(project.name)}
                      </Link>
                    </div>
                    <p className={styles.projectMeta}>
                      <QuotaRing project={project} />
                      <span>{creditLineText(project, tr)}</span>
                    </p>
                  </div>
                </div>
                <div className={styles.projectTopActions} onClick={(event) => event.stopPropagation()}>
                  <ProjectMoreMenu
                    label={tr("{0} 更多操作", tr(project.name))}
                    groups={menuGroups(project)}
                  />
                </div>
              </div>
              <dl className={styles.projectFields}>
                <div className={styles.projectMembers}>
                  <dd className={styles.memberAdminLine}>
                    <ProjectMemberList project={project} tr={tr} maxVisible={5} />
                    <div className={styles.memberSummary}>
                      <span className={styles.memberSummaryCount}>{tr("{0} 人", project.memberCount)}</span>
                      <span className={styles.memberSummaryLabel}>{tr("参与成员")}</span>
                    </div>
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
      <input ref={coverInput} type="file" accept="image/*" hidden aria-hidden="true" tabIndex={-1} onChange={onCoverPicked} />
      {dialog?.kind === "rename" ? <RenameProjectDialog project={dialog.project} onClose={() => setDialog(null)} /> : null}
      {dialog?.kind === "details" ? <ProjectDetailsDialog project={dialog.project} onClose={() => setDialog(null)} /> : null}
    </section>
  );
}
