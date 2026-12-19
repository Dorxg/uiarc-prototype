import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  FilePlus2,
  Film,
  Globe2,
  Megaphone,
  Search,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import {
  AUDIENCE_OPTIONS,
  ECOSYSTEM_METRICS,
  ECOSYSTEM_PILLARS,
  ECOSYSTEM_PROJECTS,
  MARKET_OPTIONS,
  MODE_OPTIONS,
  STATUS_OPTIONS,
  type AudienceType,
  type CoopMode,
  type EcosystemPillar,
  type EcosystemProject,
  type MarketType,
  type ProjectStatus,
} from "./ecosystemData";
import styles from "./EcosystemPage.module.css";

type BoardTab = "official" | "production" | "script";
type DialogMode = "join" | "publish" | null;

const STAGE_POSTER =
  "https://cdn.cosmos.so/0827d2f6-19b1-42d0-bf01-f64b17912dae?format=jpeg&w=1400";
const REPORT_COVER_A =
  "https://cdn.cosmos.so/fea7779a-6b53-488f-9a78-829e209ca804?format=jpeg&w=1000";
const REPORT_COVER_B =
  "https://cdn.cosmos.so/13a7b675-3afc-4d0a-9b63-0f34941de73e?format=jpeg&w=1000";

export function EcosystemPage() {
  const [boardTab, setBoardTab] = useState<BoardTab>("official");
  const [audience, setAudience] = useState<AudienceType | "全部">("全部");
  const [market, setMarket] = useState<MarketType | "全部">("全部");
  const [status, setStatus] = useState<ProjectStatus | "全部">("全部");
  const [mode, setMode] = useState<CoopMode | "全部">("全部");
  const [query, setQuery] = useState("");

  const [selectedProject, setSelectedProject] = useState<EcosystemProject | null>(null);
  const [selectedPillar, setSelectedPillar] = useState<EcosystemPillar | null>(null);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [appliedIds, setAppliedIds] = useState<Set<string>>(() => new Set());
  const [toast, setToast] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formContact, setFormContact] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2800);
  };

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ECOSYSTEM_PROJECTS.filter((p) => {
      if (audience !== "全部" && p.audience !== audience) return false;
      if (market !== "全部" && p.market !== market) return false;
      if (status !== "全部" && p.status !== status) return false;
      if (mode !== "全部" && p.mode !== mode) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.genre.toLowerCase().includes(q) ||
        p.market.toLowerCase().includes(q)
      );
    });
  }, [audience, market, status, mode, query]);

  const hasActiveFilters =
    audience !== "全部" ||
    market !== "全部" ||
    status !== "全部" ||
    mode !== "全部" ||
    query.trim().length > 0;

  const resetFilters = () => {
    setAudience("全部");
    setMarket("全部");
    setStatus("全部");
    setMode("全部");
    setQuery("");
  };

  const handleApplyProject = (project: EcosystemProject) => {
    setAppliedIds((prev) => new Set(prev).add(project.id));
    setSelectedProject(null);
    notify(`已提交「${project.title}」合作意向，官方对接人将在 24 小时内联系`);
  };

  const handleDialogSubmit = (e: FormEvent) => {
    e.preventDefault();
    const label = dialogMode === "join" ? "生态入驻申请" : "合作需求发布";
    setDialogMode(null);
    setFormTitle("");
    setFormContact("");
    notify(`${label}已提交，可在个人中心查看审核进度`);
  };

  const pillarIcon = (id: string) => {
    if (id === "netshort") return <Globe2 size={16} aria-hidden="true" />;
    if (id === "news") return <Megaphone size={16} aria-hidden="true" />;
    if (id === "opc") return <Sparkles size={16} aria-hidden="true" />;
    return <Building2 size={16} aria-hidden="true" />;
  };

  return (
    <div className={styles.page}>
      <section className={styles.stage} aria-labelledby="eco-hero-title">
        <div className={styles.posterWall} aria-hidden="true">
          <img className={styles.posterWallImg} src={STAGE_POSTER} alt="" />
        </div>

        <div className={styles.stageInner}>
          <header className={styles.stageCopy}>
            <span className={styles.stageKicker}>麦芽传媒 × 跳跃视界 × NetShort</span>
            <h1 id="eco-hero-title" className={styles.stageTitle}>
              全球短剧共创计划
            </h1>
            <p className={styles.stageSub}>让你的故事，走向全球银幕</p>

            <div className={styles.stageActions}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => setDialogMode("publish")}
              >
                <FilePlus2 size={15} aria-hidden="true" />
                发布需求
              </button>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setDialogMode("join")}
              >
                <UserPlus size={15} aria-hidden="true" />
                申请入驻
              </button>
            </div>
          </header>

          <div className={styles.reportGrid} aria-label="短剧分账战报">
            <article className={styles.reportCard}>
              <img className={styles.reportBg} src={REPORT_COVER_A} alt="" aria-hidden="true" />
              <div className={styles.reportShade} aria-hidden="true" />
              <div className={styles.reportContent}>
                <div className={styles.reportMeta}>
                  <span className={styles.reportKicker}>短剧分账战报</span>
                  <span className={styles.reportPeriod}>8–10 月总分账破</span>
                </div>
                <div className={styles.reportFigure}>
                  <span className={styles.figureNum}>3,800</span>
                  <span className={styles.figureUnit}>万+</span>
                </div>
                <p className={styles.reportFoot}>
                  覆盖北美、东南亚与国内双端发行，算力补贴与分账结算全透明
                </p>
              </div>
            </article>

            <article className={styles.reportCard}>
              <img className={styles.reportBg} src={REPORT_COVER_B} alt="" aria-hidden="true" />
              <div className={styles.reportShade} aria-hidden="true" />
              <div className={styles.reportContent}>
                <div className={styles.reportMeta}>
                  <span className={styles.reportKicker}>单剧分账标杆</span>
                  <span className={styles.reportPeriod}>合作方 · 果然天空</span>
                </div>
                <div className={styles.reportFigure}>
                  <span className={styles.figureNum}>100</span>
                  <span className={styles.figureUnit}>万元</span>
                </div>
                <p className={styles.reportFoot}>
                  《The Secret Behind the Family Portrait》海外上线周期分账
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <div className={styles.column}>
        {toast ? (
          <div className={styles.toast} role="status">
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>{toast}</span>
          </div>
        ) : null}

        <section className={styles.pillars} aria-label="生态合作模块">
          {ECOSYSTEM_PILLARS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.pillarCard}
              onClick={() => setSelectedPillar(item)}
            >
              <div className={styles.pillarTop}>
                <span className={styles.pillarIcon}>{pillarIcon(item.id)}</span>
                <ArrowUpRight size={15} className={styles.pillarArrow} aria-hidden="true" />
              </div>
              <div className={styles.pillarTitle}>{item.title}</div>
              <div className={styles.pillarSub}>{item.subtitle}</div>
            </button>
          ))}
        </section>

        <section className={styles.metricsStrip} aria-label="今日数据">
          <span className={styles.metricsLabel}>
            <span className={styles.liveDot} aria-hidden="true" />
            今日数据
          </span>
          <div className={styles.metricsList}>
            {ECOSYSTEM_METRICS.map((m) => (
              <div key={m.label} className={styles.metricItem}>
                <span className={styles.metricName}>{m.label}</span>
                <strong className={styles.metricVal}>
                  {m.value}
                  <span className={styles.metricUnit}>{m.unit}</span>
                </strong>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.board} aria-label="项目合作广场">
          <div className={styles.boardTop}>
            <SegmentedControl
              label="合作广场分类"
              value={boardTab}
              onValueChange={(v) => setBoardTab(v as BoardTab)}
              options={[
                { value: "official", label: "官方合作" },
                {
                  value: "production",
                  label: "承制广场",
                  accessory: <span className={styles.soonTag}>即将上线</span>,
                },
                {
                  value: "script",
                  label: "剧本广场",
                  accessory: <span className={styles.soonTag}>即将上线</span>,
                },
              ]}
            />

            <label className={styles.searchBox}>
              <Search size={14} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索项目名称、题材或市场…"
                aria-label="搜索项目名称"
              />
            </label>
          </div>

          {boardTab !== "official" ? (
            <div className={styles.comingSoon}>
              <Film size={22} aria-hidden="true" />
              <h3>{boardTab === "production" ? "承制广场即将上线" : "剧本广场即将上线"}</h3>
              <p>
                {boardTab === "production"
                  ? "面向已入驻工作室与 OPC 创作者开放公开承制标书与样片竞标，欢迎先申请入驻锁定首批席位。"
                  : "汇聚官方过审分集剧本与海外爆款改编权，支持在线试读与一键立项。"}
              </p>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setDialogMode("join")}
              >
                提前申请入驻
              </button>
            </div>
          ) : (
            <>
              <div className={styles.filterBar}>
                <label className={styles.filterSelect}>
                  <span className={styles.filterKey}>受众</span>
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value as AudienceType | "全部")}
                  >
                    <option value="全部">全部</option>
                    {AUDIENCE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={13} className={styles.filterChevron} aria-hidden="true" />
                </label>

                <label className={styles.filterSelect}>
                  <span className={styles.filterKey}>市场</span>
                  <select
                    value={market}
                    onChange={(e) => setMarket(e.target.value as MarketType | "全部")}
                  >
                    <option value="全部">全部</option>
                    {MARKET_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={13} className={styles.filterChevron} aria-hidden="true" />
                </label>

                <label className={styles.filterSelect}>
                  <span className={styles.filterKey}>状态</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectStatus | "全部")}
                  >
                    <option value="全部">全部</option>
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={13} className={styles.filterChevron} aria-hidden="true" />
                </label>

                <label className={styles.filterSelect}>
                  <span className={styles.filterKey}>合作方式</span>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as CoopMode | "全部")}
                  >
                    <option value="全部">全部</option>
                    {MODE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={13} className={styles.filterChevron} aria-hidden="true" />
                </label>

                <span className={styles.resultCount}>共 {filteredProjects.length} 个项目</span>

                {hasActiveFilters ? (
                  <button type="button" className={styles.resetBtn} onClick={resetFilters}>
                    重置筛选
                  </button>
                ) : null}
              </div>

              {filteredProjects.length === 0 ? (
                <div className={styles.comingSoon}>
                  <h3>暂无符合条件的官方合作项目</h3>
                  <p>试试放宽筛选条件，或直接发布你的合作需求。</p>
                  <button type="button" className={styles.secondaryBtn} onClick={resetFilters}>
                    清除筛选
                  </button>
                </div>
              ) : (
                <div className={styles.projectGrid}>
                  {filteredProjects.map((project) => {
                    const isSigned = project.status === "已签约";
                    const applied = appliedIds.has(project.id);
                    return (
                      <button
                        key={project.id}
                        type="button"
                        className={styles.projectCard}
                        onClick={() => setSelectedProject(project)}
                      >
                        <div className={styles.projectCover}>
                          <img src={project.cover} alt="" loading="lazy" />
                          <div className={styles.projectVeil} aria-hidden="true" />
                          <span
                            className={`${styles.statusPill} ${
                              isSigned ? styles.statusSigned : styles.statusOpen
                            }`}
                          >
                            {!isSigned ? <span className={styles.statusDot} aria-hidden="true" /> : null}
                            {applied ? "已提交意向" : project.status}
                          </span>
                          {!isSigned ? (
                            <span className={styles.modePill}>{project.mode}</span>
                          ) : null}
                        </div>
                        <div className={styles.projectBody}>
                          <h3 className={styles.projectTitle}>{project.title}</h3>
                          <p className={styles.projectMeta}>
                            {project.audience} · {project.genre} · {project.market} ·{" "}
                            {project.episodes} 集
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {selectedProject ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="eco-project-title"
          onClick={() => setSelectedProject(null)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <span className={styles.modalKicker}>
                {selectedProject.status} · {selectedProject.mode}
              </span>
              <button
                type="button"
                className={styles.modalClose}
                aria-label="关闭"
                onClick={() => setSelectedProject(null)}
              >
                <X size={16} />
              </button>
            </div>
            <h3 id="eco-project-title" className={styles.modalTitle}>
              {selectedProject.title}
            </h3>
            <p className={styles.modalMeta}>
              {selectedProject.audience} · {selectedProject.genre} · {selectedProject.market} ·{" "}
              {selectedProject.episodes} 集
            </p>
            <p className={styles.modalBody}>{selectedProject.summary}</p>
            <div className={styles.modalFoot}>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setSelectedProject(null)}
              >
                取消
              </button>
              <button
                type="button"
                className={styles.primaryBtn}
                disabled={selectedProject.status === "已签约" || appliedIds.has(selectedProject.id)}
                onClick={() => handleApplyProject(selectedProject)}
              >
                {selectedProject.status === "已签约"
                  ? "该项目已签约"
                  : appliedIds.has(selectedProject.id)
                    ? "已提交合作意向"
                    : "报名参与共创"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {selectedPillar ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedPillar(null)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHead}>
              <span className={styles.modalKicker}>{selectedPillar.subtitle}</span>
              <button
                type="button"
                className={styles.modalClose}
                aria-label="关闭"
                onClick={() => setSelectedPillar(null)}
              >
                <X size={16} />
              </button>
            </div>
            <h3 className={styles.modalTitle}>{selectedPillar.title}</h3>
            <p className={styles.modalBody}>{selectedPillar.detail}</p>
            <div className={styles.modalFoot}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => {
                  setSelectedPillar(null);
                  setDialogMode("join");
                }}
              >
                申请加入生态
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {dialogMode ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          onClick={() => setDialogMode(null)}
        >
          <form
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleDialogSubmit}
          >
            <div className={styles.modalHead}>
              <span className={styles.modalKicker}>跳跃视界 · 生态合作</span>
              <button
                type="button"
                className={styles.modalClose}
                aria-label="关闭"
                onClick={() => setDialogMode(null)}
              >
                <X size={16} />
              </button>
            </div>
            <h3 className={styles.modalTitle}>
              {dialogMode === "join" ? "申请入驻生态合作" : "发布短剧合作需求"}
            </h3>
            <div className={styles.formFields}>
              <label className={styles.field}>
                <span>{dialogMode === "join" ? "团队 / 个人名称" : "项目名称与题材"}</span>
                <input
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder={
                    dialogMode === "join"
                      ? "例如：某短剧工作室 / 独立 OPC 创作者"
                      : "例如：北美悬疑女频 35 集，寻 AI 承制"
                  }
                />
              </label>
              <label className={styles.field}>
                <span>联系方式（微信 / 手机号）</span>
                <input
                  required
                  value={formContact}
                  onChange={(e) => setFormContact(e.target.value)}
                  placeholder="方便官方项目经理快速对接"
                />
              </label>
            </div>
            <div className={styles.modalFoot}>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setDialogMode(null)}
              >
                取消
              </button>
              <button type="submit" className={styles.primaryBtn}>
                提交
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
