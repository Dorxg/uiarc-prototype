import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { TEAM, creditLineText, creditTone, projectCoverSrc, type CreditMode, type Project } from "./teamData";
import { useTeamOps } from "./teamOpsStore";
import styles from "./TeamPage.module.css";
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
  query?: string;
  onQueryChange?: (query: string) => void;
};

export function TeamProjects({ projects: projectsProp, query: queryProp, onQueryChange }: Props) {
  const tr = useTr();
  const ops = useTeamOps();
  const projects = projectsProp ?? ops.projects;
  const navigate = useNavigate();
  const [view, setView] = useState<ProjectView>(readView);
  const [queryLocal, setQueryLocal] = useState("");
  const query = queryProp ?? queryLocal;
  const setQuery = onQueryChange ?? setQueryLocal;
  const searchInTabs = onQueryChange != null;
  const [mode, setMode] = useState<"" | CreditMode>("");
  const [tip, setTip] = useState("");
  const [menuId, setMenuId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const keyword = query.trim();
    return projects.filter((project) => {
      if (mode && project.creditMode !== mode) return false;
      if (keyword && !project.name.includes(keyword) && !project.manager.includes(keyword)) return false;
      return true;
    });
  }, [mode, projects, query]);

  function showTip(message: string) {
    setTip(message);
    window.setTimeout(() => setTip(""), 2200);
  }

  function changeView(next: ProjectView) {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* ignore */
    }
  }

  function runMenu(projectName: string, action: string) {
    setMenuId(null);
    showTip(tr("「{0}」· {1}（原型）", tr(projectName), tr(action)));
  }

  return (
    <section className={styles.listPanel} aria-label={tr("团队项目")}>
      <div className={styles.toolBar}>
        <div className={styles.filters}>
          {searchInTabs ? null : (
            <input
              className={styles.search}
              type="search"
              placeholder={tr("搜索项目名称")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={tr("搜索项目名称")}
            />
          )}
          <select
            className={styles.select}
            aria-label={tr("积分模式")}
            value={mode}
            onChange={(event) => setMode(event.target.value as "" | CreditMode)}
          >
            {MODE_FILTERS.map((item) => (
              <option key={item.value || "all"} value={item.value}>
                {tr(item.label)}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.toolEnd}>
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
        </div>
      </div>

      {tip ? (
        <p className={styles.boardNote} role="status">
          {tip}
        </p>
      ) : null}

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
      ) : (
        <ul className={styles.projectList} data-view={view}>
          {rows.map((project) => (
            <li key={project.id} className={styles.projectCard}>
              <div className={styles.projectCover}>
                <img src={projectCoverSrc(project)} alt="" loading="lazy" />
              </div>
              <div className={styles.projectTop}>
                <div className={styles.projectIdentity}>
                  <div>
                    <div className={styles.projectNameRow}>
                      <p className={styles.projectName}>{tr(project.name)}</p>
                      <Badge tone={creditTone(project.creditMode)} size="sm" outline>
                        {tr(project.creditMode)}
                      </Badge>
                    </div>
                    <p className={styles.projectMeta}>
                      <QuotaRing project={project} />
                      <span>{creditLineText(project, tr)}</span>
                    </p>
                  </div>
                </div>
                <div className={styles.projectTopActions}>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    aria-label={tr("{0} 更多操作", tr(project.name))}
                    aria-expanded={menuId === project.id}
                    onClick={() => setMenuId((id) => (id === project.id ? null : project.id))}
                  >
                    <UseAnimIcon name="layouts-grip-horizontal" size={16} loop aria-hidden="true" />
                  </button>
                  {menuId === project.id ? (
                    <div className={styles.menuPopover} role="menu">
                      <button type="button" className={styles.menuItem} role="menuitem" onClick={() => runMenu(project.name, "项目设置")}>
                        {tr("项目设置")}
                      </button>
                      <button type="button" className={styles.menuItem} role="menuitem" onClick={() => runMenu(project.name, "邀请成员")}>
                        {tr("邀请成员")}
                      </button>
                      <button type="button" className={styles.menuItem} role="menuitem" onClick={() => runMenu(project.name, "导出消耗")}>
                        {tr("导出消耗")}
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
              <dl className={styles.projectFields}>
                <div>
                  <dt>{tr("成员数")}</dt>
                  <dd>{tr("{0} 人", project.memberCount)}</dd>
                </div>
                <div>
                  <dt>{tr("项目管理员")}</dt>
                  <dd>{tr(project.manager)}</dd>
                </div>
                <div>
                  <dt>{tr("创建时间")}</dt>
                  <dd>{project.createdAt}</dd>
                </div>
                <div>
                  <dt>{tr("项目状态")}</dt>
                  <dd>{project.enabled ? tr("项目已启用") : tr("项目已关闭")}</dd>
                </div>
              </dl>
              <div className={styles.projectActions}>
                <Button type="button" variant="secondary" size="sm" onClick={() => navigate(`/team/projects/${project.id}?tab=usage`)}>
                  {tr("消耗明细")}
                </Button>
                <Button type="button" variant="primary" size="sm" onClick={() => navigate(`/team/projects/${project.id}`)}>
                  {tr("进入项目")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
