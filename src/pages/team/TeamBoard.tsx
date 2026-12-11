import { useMemo, useState, type ReactNode } from "react";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Button } from "@/components/arc/button/button";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import styles from "./TeamPage.module.css";
import { useTr, type Tr } from "./teamI18n";

type BoardView = "overview" | "projects" | "members";
type BoardRange = "month" | "week" | "lastMonth" | "year";
type MemberStat = "consume" | "join";
type CreditMode = "independent" | "shared";

type BoardProject = {
  id: string;
  name: string;
  mode: CreditMode;
  files: number;
  episodes: number;
  members: number;
  used: number;
  quota?: number;
};

type BoardMember = {
  name: string;
  role: string;
  share: number;
  createdProjects: number;
  joined: number;
  adminProjects: number;
  editorProjects: number;
  viewerProjects: number;
  projects: string[];
  todayOut: number;
  todayMedia: { media: string; count: number }[];
  onlineMinutes: number;
  onlineSpan: string;
};

type BoardFile = {
  file: string;
  type: string;
  short: string;
  used: number;
  tasks: number;
  progress: string;
  progressPct: number;
  finished: boolean;
  tone: "" | "ok" | "warn" | "none";
};

const SCALE: Record<BoardRange, number> = {
  week: 0.32,
  month: 1,
  lastMonth: 0.84,
  year: 4.6,
};

const RANGE_LABEL: Record<BoardRange, string> = {
  month: "本月",
  week: "本周",
  lastMonth: "上月",
  year: "今年",
};

const RANGE_TEXT: Record<BoardRange, string> = {
  month: "2026-10-01 至 2026-10-13",
  week: "2026-10-07 至 2026-10-13",
  lastMonth: "2026-09-01 至 2026-09-30",
  year: "2026-01-01 至 2026-10-13",
};

const PERIOD_COL: Record<BoardRange, string> = {
  month: "本月消耗",
  week: "本周消耗",
  lastMonth: "上月消耗",
  year: "今年消耗",
};

const VIEWS: { value: BoardView; label: string }[] = [
  { value: "overview", label: "总览" },
  { value: "projects", label: "项目" },
  { value: "members", label: "成员" },
];

const RANGES: BoardRange[] = ["month", "week", "lastMonth", "year"];

const ROLES = ["", "项目管理员", "项目成员·编辑", "项目成员·查看"];

const OUTPUT_FILTERS: [string, string][] = [
  ["", "全部产出"],
  ["yes", "有产出"],
  ["no", "无产出"],
  ["视频", "视频"],
  ["图片", "图片"],
  ["音频", "音频"],
];

const FILE_TYPE_FILTERS: [string, string][] = [
  ["", "全部"],
  ["影视", "剧集"],
  ["画布", "画布"],
  ["短视频", "短视频"],
  ["转绘", "转绘"],
];

const FILE_STAGE_FILTERS: [string, string][] = [
  ["", "全部进度"],
  ["done", "已完结"],
  ["open", "未完结"],
];

const BASE_PROJECTS: BoardProject[] = [
  {
    id: "A",
    name: "都市情感短剧",
    mode: "independent",
    files: 10,
    episodes: 3,
    members: 8,
    used: 980,
    quota: 2000,
  },
  {
    id: "B",
    name: "品牌宣传片",
    mode: "shared",
    files: 10,
    episodes: 1,
    members: 6,
    used: 180,
  },
];

const BOARD_MEMBERS: BoardMember[] = [
  {
    name: "原型用户",
    role: "项目管理员",
    share: 0.3,
    createdProjects: 2,
    joined: 2,
    adminProjects: 1,
    editorProjects: 1,
    viewerProjects: 0,
    projects: ["都市情感短剧", "品牌宣传片"],
    todayOut: 5,
    todayMedia: [
      { media: "视频", count: 3 },
      { media: "图片", count: 1 },
      { media: "音频", count: 1 },
    ],
    onlineMinutes: 372,
    onlineSpan: "09:18–16:40",
  },
  {
    name: "林晓舟",
    role: "项目成员·编辑",
    share: 0.2,
    createdProjects: 2,
    joined: 2,
    adminProjects: 0,
    editorProjects: 2,
    viewerProjects: 0,
    projects: ["都市情感短剧", "品牌宣传片"],
    todayOut: 4,
    todayMedia: [
      { media: "视频", count: 3 },
      { media: "图片", count: 1 },
    ],
    onlineMinutes: 320,
    onlineSpan: "10:05–16:28",
  },
  {
    name: "陈可",
    role: "项目成员·编辑",
    share: 0.14,
    createdProjects: 2,
    joined: 2,
    adminProjects: 0,
    editorProjects: 2,
    viewerProjects: 0,
    projects: ["都市情感短剧", "品牌宣传片"],
    todayOut: 3,
    todayMedia: [
      { media: "视频", count: 2 },
      { media: "图片", count: 1 },
    ],
    onlineMinutes: 240,
    onlineSpan: "13:30–18:05",
  },
  {
    name: "周衡",
    role: "项目成员·编辑",
    share: 0.12,
    createdProjects: 1,
    joined: 2,
    adminProjects: 0,
    editorProjects: 2,
    viewerProjects: 0,
    projects: ["都市情感短剧", "品牌宣传片"],
    todayOut: 3,
    todayMedia: [
      { media: "视频", count: 2 },
      { media: "图片", count: 1 },
    ],
    onlineMinutes: 250,
    onlineSpan: "10:30–15:55",
  },
  {
    name: "许晚",
    role: "项目成员·编辑",
    share: 0.09,
    createdProjects: 1,
    joined: 2,
    adminProjects: 0,
    editorProjects: 1,
    viewerProjects: 1,
    projects: ["都市情感短剧", "品牌宣传片"],
    todayOut: 2,
    todayMedia: [
      { media: "视频", count: 1 },
      { media: "音频", count: 1 },
    ],
    onlineMinutes: 150,
    onlineSpan: "14:15–17:10",
  },
  {
    name: "江澄",
    role: "项目成员·编辑",
    share: 0.07,
    createdProjects: 1,
    joined: 1,
    adminProjects: 0,
    editorProjects: 1,
    viewerProjects: 0,
    projects: ["都市情感短剧"],
    todayOut: 1,
    todayMedia: [{ media: "图片", count: 1 }],
    onlineMinutes: 70,
    onlineSpan: "16:00–17:15",
  },
  {
    name: "苏晴",
    role: "项目成员·查看",
    share: 0.05,
    createdProjects: 0,
    joined: 2,
    adminProjects: 0,
    editorProjects: 0,
    viewerProjects: 2,
    projects: ["都市情感短剧", "品牌宣传片"],
    todayOut: 0,
    todayMedia: [],
    onlineMinutes: 24,
    onlineSpan: "15:40–16:10",
  },
  {
    name: "顾宁",
    role: "项目成员·查看",
    share: 0.03,
    createdProjects: 0,
    joined: 1,
    adminProjects: 0,
    editorProjects: 0,
    viewerProjects: 1,
    projects: ["都市情感短剧"],
    todayOut: 0,
    todayMedia: [],
    onlineMinutes: 30,
    onlineSpan: "15:20–15:52",
  },
];

const DAY_LABELS = [
  { date: "10/07", week: "周三" },
  { date: "10/08", week: "周四" },
  { date: "10/09", week: "周五" },
  { date: "10/10", week: "周六" },
  { date: "10/11", week: "周日" },
  { date: "10/12", week: "周一" },
  { date: "10/13", week: "周二" },
];

const EPISODE_POINTS = [8, 10, 7, 3, 2, 9, 6];
const SPEND_POINTS_BASE = [180, 220, 160, 70, 40, 210, 140];

const FILE_TEMPLATES: BoardFile[] = [
  { file: "重逢篇", type: "影视", short: "剧集", used: 314, tasks: 18, progress: "5/8 集", progressPct: 63, finished: false, tone: "" },
  { file: "误会篇", type: "影视", short: "剧集", used: 216, tasks: 12, progress: "2/6 集", progressPct: 33, finished: false, tone: "" },
  { file: "告白篇", type: "影视", short: "剧集", used: 137, tasks: 8, progress: "0/4 集", progressPct: 0, finished: false, tone: "warn" },
  { file: "角色设定板", type: "画布", short: "画布", used: 88, tasks: 9, progress: "不分集", progressPct: 0, finished: false, tone: "none" },
  { file: "分镜画布", type: "画布", short: "画布", used: 69, tasks: 6, progress: "不分集", progressPct: 0, finished: false, tone: "none" },
  { file: "预告短片", type: "短视频", short: "短视频", used: 78, tasks: 5, progress: "已出片", progressPct: 100, finished: true, tone: "ok" },
  { file: "情感切片", type: "短视频", short: "短视频", used: 49, tasks: 3, progress: "未出片", progressPct: 0, finished: false, tone: "warn" },
  { file: "英文配音版", type: "转绘", short: "转绘", used: 39, tasks: 2, progress: "已出片", progressPct: 100, finished: true, tone: "ok" },
  { file: "片头包装", type: "短视频", short: "短视频", used: 49, tasks: 4, progress: "未出片", progressPct: 0, finished: false, tone: "warn" },
  { file: "场景概念", type: "画布", short: "画布", used: 41, tasks: 3, progress: "不分集", progressPct: 0, finished: false, tone: "none" },
];

function fmt(n: number) {
  return Math.round(n).toLocaleString("en-US");
}

function formatDuration(minutes: number, tr: Tr) {
  if (!minutes) return tr("未上线");
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return tr("{0}分钟", rest);
  if (!rest) return tr("{0}小时", hours);
  return tr("{0}小时{1}分", hours, rest);
}

function formatClip(seconds: number, tr: Tr) {
  if (!seconds) return tr("0秒");
  if (seconds < 60) return tr("{0}秒", seconds);
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (!rest) return tr("{0}分钟", minutes);
  return tr("{0}分{1}秒", minutes, rest);
}

function modeLabel(mode: CreditMode, tr: Tr) {
  return mode === "independent" ? tr("独立额度") : tr("团队共享积分");
}

function scaledUsed(base: number, range: BoardRange) {
  return Math.round(base * SCALE[range]);
}

function KpiCard({
  label,
  value,
  hint,
  tone,
  primary,
}: {
  label: string;
  value: ReactNode;
  hint: ReactNode;
  tone?: "" | "warn" | "ok";
  primary?: boolean;
}) {
  const toneClass =
    tone === "warn" ? ` ${styles.boardKpi_warn}` : tone === "ok" ? ` ${styles.boardKpi_ok}` : "";
  const primaryClass = primary ? ` ${styles.boardKpiPrimary}` : "";
  return (
    <article className={`${styles.boardKpi}${primaryClass}${toneClass}`}>
      <p className={styles.paneLabel}>{label}</p>
      <p className={primary ? styles.boardKpiValuePrimary : styles.kpiValue}>{value}</p>
      <p className={styles.boardKpiHint}>{hint}</p>
    </article>
  );
}

export function TeamBoard() {
  const tr = useTr();
  const [view, setView] = useState<BoardView>("overview");
  const [range, setRange] = useState<BoardRange>("month");
  const [boardProject, setBoardProject] = useState("");
  const [memberStat, setMemberStat] = useState<MemberStat>("consume");
  const [keyword, setKeyword] = useState("");
  const [role, setRole] = useState("");
  const [outputFilter, setOutputFilter] = useState("");
  const [fileQuery, setFileQuery] = useState("");
  const [fileKind, setFileKind] = useState("");
  const [fileStage, setFileStage] = useState("");
  const [dayPick, setDayPick] = useState(5);
  const [dayOpen, setDayOpen] = useState(true);
  const [exportTip, setExportTip] = useState("");
  const [actionTip, setActionTip] = useState("");

  const projectRows = useMemo(() => {
    const used = BASE_PROJECTS.map((item) => ({
      ...item,
      used: scaledUsed(item.used, range),
    }));
    const total = used.reduce((sum, item) => sum + item.used, 0) || 1;
    return used
      .map((item) => ({
        ...item,
        percent: Math.round((item.used / total) * 100),
      }))
      .sort((a, b) => b.used - a.used);
  }, [range]);

  const totalUsed = projectRows.reduce((sum, item) => sum + item.used, 0);
  const focusProject = projectRows.find((item) => item.id === boardProject) || null;
  const focusUsed = focusProject ? focusProject.used : totalUsed;
  const memberAvg = Math.round(focusUsed / BOARD_MEMBERS.length);
  const projectAvg = Math.round(totalUsed / Math.max(projectRows.length, 1));
  const independentCount = projectRows.filter((item) => item.mode === "independent").length;
  const quotaProjects = projectRows.filter((item) => item.mode === "independent" && item.quota != null);
  const sharedProjects = projectRows.filter((item) => item.mode === "shared");
  const quotaTotal = quotaProjects.reduce((sum, item) => sum + (item.quota || 0), 0);
  const quotaUsed = quotaProjects.reduce((sum, item) => sum + item.used, 0);
  const quotaLeft = quotaTotal - quotaUsed;

  const compareText =
    range === "month"
      ? tr("较上月 ↑ 19%")
      : range === "week"
        ? tr("占本月 32%")
        : range === "lastMonth"
          ? tr("上月窗口，用来对照本月")
          : tr("今年 1–10 月合计");

  const offline = BOARD_MEMBERS.filter((item) => !item.onlineMinutes).length;
  const activeToday = BOARD_MEMBERS.filter((item) => item.onlineMinutes).length;
  const weekEpisodes = 45;
  const weekCanvas = 28;

  const spendPoints = SPEND_POINTS_BASE.map((value) => scaledUsed(value, range));
  const dayIndex = Math.min(Math.max(dayPick, 0), DAY_LABELS.length - 1);
  const dayLabel = DAY_LABELS[dayIndex];
  const chartMax = Math.max(...EPISODE_POINTS, 1);

  const dayRows = useMemo(() => {
    const weights = BOARD_MEMBERS.map((item) => Math.max(item.share, 0.01));
    const weightSum = weights.reduce((sum, value) => sum + value, 0);
    const episodes = weights.map((weight) => Math.round((EPISODE_POINTS[dayIndex] * weight) / weightSum));
    const spend = weights.map((weight) => Math.round((spendPoints[dayIndex] * weight) / weightSum));
    return BOARD_MEMBERS.map((member, index) => ({
      name: member.name,
      role: member.role,
      episodes: episodes[index],
      seconds: episodes[index] * 48,
      spend: spend[index],
    })).sort((a, b) => b.episodes - a.episodes || a.name.localeCompare(b.name, "zh"));
  }, [dayIndex, spendPoints]);

  const scopeMembers = useMemo(() => {
    const query = keyword.trim();
    const pool = focusProject
      ? BOARD_MEMBERS.filter((item) => item.projects.includes(focusProject.name))
      : BOARD_MEMBERS;
    const shareSum = pool.reduce((sum, item) => sum + item.share, 0) || 1;
    let allocated = 0;
    const withUsed = pool.map((item, index) => {
      const used =
        index === pool.length - 1
          ? Math.max(focusUsed - allocated, 0)
          : Math.round((focusUsed * item.share) / shareSum);
      allocated += used;
      return { ...item, used };
    });
    return withUsed.filter((item) => {
      if (role && item.role !== role) return false;
      if (query && !item.name.includes(query)) return false;
      if (memberStat !== "consume") return true;
      if (outputFilter === "yes") return item.todayOut > 0;
      if (outputFilter === "no") return item.todayOut === 0;
      if (outputFilter === "视频" || outputFilter === "图片" || outputFilter === "音频") {
        return item.todayMedia.some((part) => part.media === outputFilter);
      }
      return true;
    });
  }, [focusProject, focusUsed, keyword, memberStat, outputFilter, role]);

  const listedFiles = useMemo(() => {
    if (!focusProject) return [] as Array<BoardFile & { percent: number }>;
    const scale = focusProject.used / 980;
    const files = FILE_TEMPLATES.slice(0, focusProject.files).map((item) => ({
      ...item,
      used: Math.max(1, Math.round(item.used * scale)),
      tasks: Math.max(1, Math.round(item.tasks * scale)),
    }));
    const total = files.reduce((sum, item) => sum + item.used, 0) || 1;
    return files
      .map((item) => ({ ...item, percent: Math.round((item.used / total) * 100) }))
      .filter((item) => {
        if (fileQuery.trim() && !item.file.includes(fileQuery.trim())) return false;
        if (fileKind && item.type !== fileKind) return false;
        if (fileStage === "done") return item.finished || item.tone === "none";
        if (fileStage === "open") return !item.finished && item.tone !== "none";
        return true;
      });
  }, [fileKind, fileQuery, fileStage, focusProject]);

  const focusFiles = useMemo(() => {
    if (!focusProject) return [] as Array<BoardFile & { percent: number }>;
    const scale = focusProject.used / 980;
    const files = FILE_TEMPLATES.slice(0, focusProject.files).map((item) => ({
      ...item,
      used: Math.max(1, Math.round(item.used * scale)),
      tasks: Math.max(1, Math.round(item.tasks * scale)),
    }));
    const total = files.reduce((sum, item) => sum + item.used, 0) || 1;
    return files
      .map((item) => ({ ...item, percent: Math.round((item.used / total) * 100) }))
      .sort((a, b) => b.used - a.used);
  }, [focusProject]);

  const topFile = focusFiles[0];
  const focusTasks = focusFiles.reduce((sum, item) => sum + item.tasks, 0);
  const seriesFiles = focusFiles.filter((item) => item.type === "影视");
  const focusEpisodes = seriesFiles.reduce((sum, item) => sum + (item.file === "重逢篇" ? 8 : item.file === "误会篇" ? 6 : 4), 0);
  const focusReleased = seriesFiles.reduce((sum, item) => {
    if (item.file === "重逢篇") return sum + 5;
    if (item.file === "误会篇") return sum + 2;
    return sum;
  }, 0);
  const creators = (focusProject
    ? BOARD_MEMBERS.filter((item) => item.projects.includes(focusProject.name) && !item.role.includes("查看"))
    : BOARD_MEMBERS.filter((item) => !item.role.includes("查看")));
  const peopleAvg = creators.length ? Math.round(focusUsed / creators.length) : 0;

  const quotaSummary = sharedProjects.length
    ? {
        label: tr("项目积分模式"),
        value: quotaProjects.length ? tr("混合模式") : tr("团队共享"),
        hint: quotaProjects.length
          ? tr("独立额度 {0} 项 · 团队共享 {1} 项", quotaProjects.length, sharedProjects.length)
          : tr("{0} 个项目共用团队积分，不单设额度", sharedProjects.length),
        tone: "" as const,
      }
    : {
        label: tr("独立额度合计"),
        value: quotaProjects.length ? tr("{0} 积分", fmt(quotaTotal)) : tr("未设置"),
        hint: quotaProjects.length
          ? tr(
              "{0} · {1} 个项目",
              quotaLeft < 0 ? tr("本期已超出 {0}", fmt(-quotaLeft)) : tr("剩余 {0}", fmt(quotaLeft)),
              quotaProjects.length,
            )
          : tr("暂无独立额度项目"),
        tone: (quotaLeft < 0 ? "warn" : "") as "" | "warn",
      };

  const quotaFact =
    focusProject && focusProject.mode === "independent" && focusProject.quota != null
      ? {
          label: tr("项目额度"),
          value: tr("{0} 积分", fmt(focusProject.quota)),
          hint: focusUsed - focusProject.quota > 0 ? tr("本期已超出 {0}", fmt(focusUsed - focusProject.quota)) : tr("剩余 {0}", fmt(focusProject.quota - focusUsed)),
          tone: (focusUsed - focusProject.quota > 0 ? "warn" : "ok") as "" | "warn" | "ok",
        }
      : {
          label: tr("项目积分模式"),
          value: tr("团队共享"),
          hint: tr("直接使用团队剩余积分，不单设项目额度"),
          tone: "" as const,
        };

  function handleExport() {
    const scope = focusProject ? tr(focusProject.name) : tr("全部项目");
    const rows = [
      [tr("范围"), tr("周期"), tr("消耗积分")],
      [scope, tr(RANGE_LABEL[range]), String(focusUsed)],
      ...projectRows.map((item) => [tr(item.name), tr(RANGE_LABEL[range]), String(item.used)]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `team-board-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExportTip(tr("已下载看板 CSV"));
    window.setTimeout(() => setExportTip(""), 2400);
  }

  function handleConsume(name: string) {
    setActionTip(tr("已打开「{0}」消耗明细（原型交互）", tr(name)));
    window.setTimeout(() => setActionTip(""), 2400);
  }

  const overviewKpis = focusProject
    ? [
        <KpiCard key="spend" primary label={tr("积分消耗")} value={tr("{0} 积分", fmt(focusUsed))} hint={compareText} tone="warn" />,
        <KpiCard key="quota" label={quotaFact.label} value={quotaFact.value} hint={quotaFact.hint} tone={quotaFact.tone} />,
        <KpiCard key="eps" label={tr("累计生成集数")} value={tr("{0} 集", focusEpisodes)} hint={tr("已出片 {0} 集", focusReleased)} />,
        <KpiCard key="avg" label={tr("人均消耗")} value={tr("{0} 积分", fmt(peopleAvg))} hint={tr("{0} 名创作成员", creators.length)} />,
      ]
    : [
        <KpiCard key="spend" primary label={tr("本期消耗")} value={tr("{0} 积分", fmt(totalUsed))} hint={compareText} />,
        <KpiCard key="quota" label={quotaSummary.label} value={quotaSummary.value} hint={quotaSummary.hint} tone={quotaSummary.tone} />,
        <KpiCard key="avg" label={tr("人均消耗")} value={tr("{0} 积分", fmt(memberAvg))} hint={tr("{0} 名成员", BOARD_MEMBERS.length)} />,
        <KpiCard
          key="week"
          label={tr("近7日产出")}
          value={
            <>
              {tr("{0} 集", weekEpisodes)}
              <em> · {tr("画布 {0}", weekCanvas)}</em>
            </>
          }
          hint={tr("今日活跃 {0} 人", activeToday)}
        />,
      ];

  const projectKpis = focusProject
    ? [
        <KpiCard key="spend" primary label={tr("本期消耗")} value={tr("{0} 积分", fmt(focusUsed))} hint={tr("{0} 个文件合计", focusFiles.length)} />,
        <KpiCard key="files" label={tr("文件数")} value={String(focusFiles.length)} hint={tr(focusProject.name)} />,
        <KpiCard key="tasks" label={tr("生成次数")} value={tr("{0} 次", focusTasks)} hint={tr("成功生成合计")} />,
        <KpiCard
          key="top"
          label={tr("最大文件占比")}
          value={`${topFile ? topFile.percent : 0}%`}
          hint={topFile ? tr(topFile.file) : "—"}
          tone={topFile && topFile.percent >= 60 ? "warn" : "ok"}
        />,
      ]
    : [
        <KpiCard key="spend" primary label={tr("本期消耗")} value={tr("{0} 积分", fmt(totalUsed))} hint={compareText} />,
        <KpiCard key="count" label={tr("项目数")} value={String(projectRows.length)} hint={tr("当前在做")} />,
        <KpiCard key="avg" label={tr("单项目均消耗")} value={tr("{0} 积分", fmt(projectAvg))} hint={tr("对照是否偏离")} />,
        <KpiCard
          key="quota"
          label={tr("独立额度项目")}
          value={
            <>
              {independentCount}
              <em> / {projectRows.length}</em>
            </>
          }
          hint={tr("其余扣团队积分")}
        />,
      ];

  const memberKpis = [
    <KpiCard key="avg" primary label={tr("人均消耗")} value={tr("{0} 积分", fmt(peopleAvg))} hint={compareText} />,
    <KpiCard
      key="count"
      label={tr("成员数")}
      value={String(scopeMembers.length)}
      hint={focusProject ? tr("参与 {0}", tr(focusProject.name)) : tr("当前筛选")}
    />,
    <KpiCard
      key="offline"
      label={tr("今日未上线")}
      value={tr("{0} 人", offline)}
      hint={tr("近 7 日最后一天")}
      tone={offline ? "warn" : "ok"}
    />,
  ];

  const chartTitle =
    range === "week" ? tr("本周集数与积分") : range === "lastMonth" ? tr("上月集数与积分") : range === "year" ? tr("今年集数与积分") : tr("本月集数与积分");

  const activeKpis = view === "overview" ? overviewKpis : view === "projects" ? projectKpis : memberKpis;

  return (
    <section className={styles.board} aria-label={tr("团队运营看板")}>
      <header className={styles.boardToolbar}>
        <label className={styles.boardProjectSwitch}>
          <span className={styles.boardProjectText}>
            <small>{tr("项目范围")}</small>
            <b>{focusProject ? tr(focusProject.name) : tr("全部项目")}</b>
          </span>
          <select
            aria-label={tr("项目范围")}
            className={styles.select}
            value={boardProject}
            onChange={(event) => {
              setBoardProject(event.target.value);
              setFileQuery("");
              setFileKind("");
              setFileStage("");
              setActionTip("");
            }}
          >
            <option value="">{tr("全部项目")}</option>
            {projectRows.map((item) => (
              <option key={item.id} value={item.id}>
                {tr(item.name)}
              </option>
            ))}
          </select>
        </label>

        <div className={styles.boardToolbarCore}>
          <SegmentedControl
            label={tr("看板视图")}
            value={view}
            onValueChange={(next) => setView(next as BoardView)}
            options={VIEWS.map((item) => ({ ...item, label: tr(item.label) }))}
          />
          <SegmentedControl
            label={tr("统计周期")}
            value={range}
            onValueChange={(next) => setRange(next as BoardRange)}
            options={RANGES.map((key) => ({ value: key, label: tr(RANGE_LABEL[key]) }))}
          />
        </div>

        <div className={styles.boardHeadActions}>
          <span className={styles.boardRangeText}>{tr(RANGE_TEXT[range])}</span>
          <Button type="button" variant="secondary" size="sm" onClick={handleExport}>
            <UseAnimIcon name="nature-cloud-download" size={14} hoverPlay aria-hidden="true" />
            {tr("导出")}
          </Button>
        </div>
      </header>

      {(exportTip || actionTip) && (
        <p className={styles.boardNote} role="status">
          {exportTip || actionTip}
        </p>
      )}

      <div className={styles.boardKpis}>{activeKpis}</div>

      {view === "overview" ? (
        <div className={styles.boardModule}>
          <section className={`${styles.boardPanel} ${styles.boardPanelHero}`}>
            <div className={styles.boardPanelHead}>
              <h3 className={styles.boardPanelTitle}>{chartTitle}</h3>
              <span className={styles.boardNote}>
                {tr("选中 {0} {1} · {2} 集 · {3} 积分", dayLabel.date, tr(dayLabel.week), EPISODE_POINTS[dayIndex], fmt(spendPoints[dayIndex]))}
              </span>
            </div>
            <div className={styles.boardHeroSplit}>
              <div className={styles.boardChart} role="img" aria-label={tr("集数与积分柱状图")}>
                {DAY_LABELS.map((day, index) => {
                  const height = Math.max((EPISODE_POINTS[index] / chartMax) * 100, 4);
                  const selected = index === dayIndex;
                  return (
                    <button
                      key={day.date}
                      type="button"
                      className={`${styles.boardBar}${selected ? ` ${styles.boardBarActive}` : ""}`}
                      onClick={() => {
                        setDayPick(index);
                        setDayOpen(true);
                      }}
                      aria-pressed={selected}
                      aria-label={tr("{0} {1}，{2} 集，{3} 积分", day.date, tr(day.week), EPISODE_POINTS[index], fmt(spendPoints[index]))}
                    >
                      <span className={styles.boardBarTrack}>
                        <span className={styles.boardBarFill} style={{ height: `${height}%` }} />
                      </span>
                      <em>{EPISODE_POINTS[index]}</em>
                      <small>
                        {day.date}
                        <br />
                        {tr(day.week)}
                      </small>
                    </button>
                  );
                })}
              </div>

              <aside className={styles.boardComposeRail} aria-label={focusProject ? tr("文件投入") : tr("消耗构成")}>
                <div className={styles.boardPanelHead}>
                  <h3 className={styles.boardPanelTitle}>{focusProject ? tr("文件投入") : tr("消耗构成")}</h3>
                  {focusProject ? <span className={styles.boardNote}>{tr("{0} 积分", fmt(focusUsed))}</span> : null}
                </div>
                {focusProject ? (
                  <div className={styles.boardSpendList}>
                    {focusFiles.slice(0, 6).map((item, index) => (
                      <button
                        key={item.file}
                        type="button"
                        className={styles.boardSpendRow}
                        onClick={() => handleConsume(item.file)}
                      >
                        <i>{index + 1}</i>
                        <b>{tr(item.file)}</b>
                        <s className={styles.boardSpendMeter}>
                          <b style={{ width: `${Math.max(item.percent, 2)}%` }} />
                        </s>
                        <strong>{fmt(item.used)}</strong>
                        <em>{item.percent}%</em>
                        <span>{item.progress === "不分集" ? tr("{0} 张", item.tasks) : tr(item.progress)}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className={styles.boardComposeList}>
                    {projectRows.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`${styles.boardCompose}${item.percent >= 60 ? ` ${styles.boardComposeWarn}` : ""}`}
                        onClick={() => {
                          setBoardProject(item.id);
                          setView("projects");
                        }}
                      >
                        <span>{tr(item.name)}</span>
                        <i className={styles.boardMeter}>
                          <b style={{ width: `${item.percent}%` }} />
                        </i>
                        <em>{item.percent}%</em>
                      </button>
                    ))}
                  </div>
                )}
              </aside>
            </div>

            <div className={styles.boardDayFold}>
              <button
                type="button"
                className={styles.boardDayToggle}
                aria-expanded={dayOpen}
                onClick={() => setDayOpen((open) => !open)}
              >
                {dayOpen ? tr("收起日明细") : tr("展开 {0} {1} 日明细", dayLabel.date, tr(dayLabel.week))}
              </button>
              {dayOpen ? (
                <div className={`${styles.boardScroll} ${styles.boardScrollFlush}`}>
                  <div className={`${styles.boardRow} ${styles.boardRowDay} ${styles.boardRowHead}`}>
                    <span>{tr("成员")}</span>
                    <span>{tr("角色")}</span>
                    <span>{tr("集数")}</span>
                    <span>{tr("时长")}</span>
                    <span>{tr("消耗积分")}</span>
                  </div>
                  {dayRows.map((item) => (
                    <div key={item.name} className={`${styles.boardRow} ${styles.boardRowDay}`}>
                      <span className={styles.strong}>{tr(item.name)}</span>
                      <span className={styles.boardMuted}>{tr(item.role)}</span>
                      <span className={styles.num}>{item.episodes ? tr("{0} 集", item.episodes) : tr("无产出")}</span>
                      <span>{item.episodes ? formatClip(item.seconds, tr) : "—"}</span>
                      <span className={styles.num}>{item.spend ? fmt(item.spend) : "0"}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}

      {view === "projects" ? (
        <div className={styles.boardModule}>
          <section className={styles.boardTableShell} aria-label={focusProject ? tr("项目文件") : tr("项目列表")}>
            {focusProject ? (
              <div className={styles.boardToolrow}>
                <div className={styles.boardTypeTabs}>
                  <div className={styles.boardStatSwitch} role="tablist" aria-label={tr("文件类型")}>
                    {FILE_TYPE_FILTERS.map(([value, label]) => {
                      const count = value
                        ? FILE_TEMPLATES.slice(0, focusProject.files).filter((file) => file.type === value).length
                        : focusProject.files;
                      const active = fileKind === value;
                      return (
                        <button
                          key={value || "all-type"}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          className={active ? styles.boardStatActive : undefined}
                          onClick={() => setFileKind(value)}
                        >
                          {tr(label)}
                          <em>{count}</em>
                        </button>
                      );
                    })}
                  </div>
                  {listedFiles.length !== focusProject.files ? (
                    <span className={styles.boardNote}>{tr("筛出 {0} 个", listedFiles.length)}</span>
                  ) : null}
                </div>
                <div className={styles.boardFilters}>
                  <input
                    className={styles.search}
                    type="search"
                    placeholder={tr("搜索文件")}
                    value={fileQuery}
                    onChange={(event) => setFileQuery(event.target.value)}
                    aria-label={tr("搜索文件")}
                  />
                  <select
                    className={styles.select}
                    aria-label={tr("完成进度")}
                    value={fileStage}
                    onChange={(event) => setFileStage(event.target.value)}
                  >
                    {FILE_STAGE_FILTERS.map(([value, label]) => (
                      <option key={value || "all-stage"} value={value}>
                        {tr(label)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className={styles.boardToolrow}>
                <p className={styles.boardTableCaption}>{tr("按消耗占比排序 · 点击查看消耗可下钻文件")}</p>
              </div>
            )}

            <div className={styles.boardScrollFlushEdge}>
              {focusProject ? (
                <>
                  <div className={`${styles.boardRow} ${styles.boardRowFiles} ${styles.boardRowHead}`}>
                    <span>{tr("文件")}</span>
                    <span>{tr("完成进度")}</span>
                    <span>{tr(PERIOD_COL[range])}</span>
                    <span>{tr("生成次数")}</span>
                    <span>{tr("占项目")}</span>
                    <span>{tr("操作")}</span>
                  </div>
                  {listedFiles.length ? (
                    listedFiles.map((item) => (
                      <div key={item.file} className={`${styles.boardRow} ${styles.boardRowFiles}`}>
                        <span className={styles.boardFile}>
                          <em>{tr(item.short)}</em>
                          <b>{tr(item.file)}</b>
                        </span>
                        {item.tone === "none" ? (
                          <span className={styles.boardMuted}>{tr("不分集")}</span>
                        ) : (
                          <span
                            className={
                              item.tone === "ok"
                                ? `${styles.boardProgress} ${styles.boardProgress_ok}`
                                : item.tone === "warn"
                                  ? `${styles.boardProgress} ${styles.boardProgress_warn}`
                                  : styles.boardProgress
                            }
                          >
                            <b>{item.finished ? tr("已完结") : tr(item.progress)}</b>
                            <i className={styles.boardMeter}>
                              <b style={{ width: `${item.progressPct}%` }} />
                            </i>
                          </span>
                        )}
                        <span className={styles.boardMetric}>
                          <b>{fmt(item.used)}</b>
                          <em>{tr("积分")}</em>
                        </span>
                        <span className={styles.boardMetric}>
                          <b>{item.tasks}</b>
                          <em>{tr("次")}</em>
                        </span>
                        <span className={styles.boardShare}>
                          <em>{item.percent}%</em>
                          <i className={styles.boardMeter}>
                            <b style={{ width: `${item.percent}%` }} />
                          </i>
                        </span>
                        <button type="button" className={styles.boardLink} onClick={() => handleConsume(item.file)}>
                          {tr("查看详情")}
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className={styles.boardEmpty}>{tr("没有符合筛选的文件")}</p>
                  )}
                </>
              ) : (
                <>
                  <div className={`${styles.boardRow} ${styles.boardRowProjects} ${styles.boardRowHead}`}>
                    <span>{tr("项目")}</span>
                    <span>{tr("积分模式")}</span>
                    <span>{tr(PERIOD_COL[range])}</span>
                    <span>{tr("占总消耗")}</span>
                    <span>{tr("健康")}</span>
                    <span>{tr("操作")}</span>
                  </div>
                  {projectRows.map((item) => (
                    <div key={item.id} className={`${styles.boardRow} ${styles.boardRowProjects}`}>
                      <button type="button" className={styles.boardNameLink} onClick={() => setBoardProject(item.id)}>
                        {tr(item.name)}
                      </button>
                      <span
                        className={
                          item.mode === "independent" ? styles.boardModeQuota : styles.boardModePoints
                        }
                      >
                        {modeLabel(item.mode, tr)}
                      </span>
                      <span className={styles.num}>{fmt(item.used)}</span>
                      <span className={styles.boardShareWide}>
                        <i className={styles.boardMeter}>
                          <b style={{ width: `${item.percent}%` }} />
                        </i>
                        <em>{item.percent}%</em>
                      </span>
                      <span className={item.percent >= 60 ? styles.boardHealthWarn : styles.boardHealthOk}>
                        {item.percent >= 60 ? tr("过于集中") : tr("正常")}
                      </span>
                      <button type="button" className={styles.boardLink} onClick={() => handleConsume(item.name)}>
                        {tr("查看消耗")}
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </section>
        </div>
      ) : null}

      {view === "members" ? (
        <div className={styles.boardModule}>
          <section className={styles.boardTableShell} aria-label={tr("成员统计")}>
            <div className={styles.boardToolrow}>
              <div className={styles.boardStatSwitch}>
                <button
                  type="button"
                  className={memberStat === "consume" ? styles.boardStatActive : undefined}
                  onClick={() => setMemberStat("consume")}
                >
                  {tr("创作消耗")}
                </button>
                <button
                  type="button"
                  className={memberStat === "join" ? styles.boardStatActive : undefined}
                  onClick={() => setMemberStat("join")}
                >
                  {tr("项目参与")}
                </button>
              </div>
              <div className={styles.boardFilters}>
                <input
                  className={styles.search}
                  type="search"
                  placeholder={tr("搜索成员")}
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  aria-label={tr("搜索成员")}
                />
                <select
                  className={styles.select}
                  aria-label={tr("角色")}
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                >
                  {ROLES.map((item) => (
                    <option key={item || "all"} value={item}>
                      {item ? tr(item) : tr("全部角色")}
                    </option>
                  ))}
                </select>
                {memberStat === "consume" ? (
                  <select
                    className={styles.select}
                    aria-label={tr("今日产出")}
                    value={outputFilter}
                    onChange={(event) => setOutputFilter(event.target.value)}
                  >
                    {OUTPUT_FILTERS.map(([value, label]) => (
                      <option key={value || "all-out"} value={value}>
                        {tr(label)}
                      </option>
                    ))}
                  </select>
                ) : null}
              </div>
            </div>

            <div className={styles.boardScrollFlushEdge}>
              {memberStat === "consume" ? (
                <>
                  <div className={`${styles.boardRow} ${styles.boardRowMembers} ${styles.boardRowHead}`}>
                    <span>{tr("成员")}</span>
                    <span>{tr("角色")}</span>
                    <span>{tr("今日产出")}</span>
                    <span>{tr("在线")}</span>
                    <span>{tr("本期消耗")}</span>
                    <span>{focusProject ? tr("占项目") : tr("占团队")}</span>
                    <span>{tr("创作项目")}</span>
                  </div>
                  {scopeMembers.length ? (
                    scopeMembers.map((item) => {
                      const share = focusUsed ? Math.round((item.used / focusUsed) * 100) : 0;
                      return (
                        <div key={item.name} className={`${styles.boardRow} ${styles.boardRowMembers}`}>
                          <span className={styles.strong}>{tr(item.name)}</span>
                          <span>{tr(item.role)}</span>
                          <span>
                            {item.todayOut ? (
                              <span className={styles.boardOut}>
                                <b>{item.todayOut}</b>
                                <span>{tr("条")}</span>
                                {item.todayMedia.map((part) => (
                                  <em key={part.media}>
                                    {tr(part.media)} {part.count}
                                  </em>
                                ))}
                              </span>
                            ) : (
                              <span className={styles.boardMuted}>{tr("无产出")}</span>
                            )}
                          </span>
                          <span className={item.onlineMinutes ? undefined : styles.boardMuted}>
                            {item.onlineMinutes ? formatDuration(item.onlineMinutes, tr) : tr("未上线")}
                          </span>
                          <span className={styles.num}>{fmt(item.used)}</span>
                          <span>{share}%</span>
                          <span>{item.createdProjects}</span>
                        </div>
                      );
                    })
                  ) : (
                    <p className={styles.boardEmpty}>{tr("暂无成员消耗数据")}</p>
                  )}
                </>
              ) : (
                <>
                  <div className={`${styles.boardRow} ${styles.boardRowJoin} ${styles.boardRowHead}`}>
                    <span>{tr("成员")}</span>
                    <span>{tr("角色")}</span>
                    <span>{tr("参与项目")}</span>
                    <span>{tr("管理项目")}</span>
                    <span>{tr("编辑项目")}</span>
                    <span>{tr("查看项目")}</span>
                  </div>
                  {scopeMembers.length ? (
                    scopeMembers.map((item) => (
                      <div key={item.name} className={`${styles.boardRow} ${styles.boardRowJoin}`}>
                        <span className={styles.strong}>{tr(item.name)}</span>
                        <span>{tr(item.role)}</span>
                        <span>{item.joined}</span>
                        <span>{item.adminProjects}</span>
                        <span>{item.editorProjects}</span>
                        <span>{item.viewerProjects}</span>
                      </div>
                    ))
                  ) : (
                    <p className={styles.boardEmpty}>{tr("暂无成员消耗数据")}</p>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}
