export type TeamRole = "团队创建者" | "管理员" | "成员";
export type ProjectRole = "管理员" | "编辑" | "查看";
export type CreditMode = "独立额度" | "团队共享积分";
export type ApplicationStatus = "待审核" | "已通过" | "已拒绝";
export type ApplicationType = "团队申请" | "项目申请";

export type MemberProject = {
  id: string;
  name: string;
  role: ProjectRole;
  monthlyUsed: number;
};

export type Member = {
  id: string;
  name: string;
  role: TeamRole;
  isSelf?: boolean;
  joinedAt: string;
  totalUsed: number;
  projects: MemberProject[];
};

export type Project = {
  id: string;
  name: string;
  creditMode: CreditMode;
  creditLine: string;
  /** Independent quota only: total allocated and still remaining (points). */
  creditTotal?: number;
  creditRemaining?: number;
  memberCount: number;
  manager: string;
  /** When a project has multiple managers, all of them are listed here. */
  managers?: string[];
  createdAt: string;
  enabled: boolean;
  /** Academy asset id, or a data URL for an uploaded cover. */
  cover?: string;
};

export function projectManagers(project: Project): string[] {
  return project.managers?.length ? project.managers : [project.manager];
}

const ACADEMY_ASSET = `${import.meta.env.BASE_URL}assets/academy/`;

export function projectCoverSrc(project: Project) {
  const id = project.cover ?? projectCoverId(project.name);
  if (id.startsWith("data:")) return id;
  return `${ACADEMY_ASSET}${id}.jpg`;
}

export function projectCoverId(name: string) {
  if (name.includes("漫")) return "activity-6";
  if (name.includes("宣传") || name.includes("视频") || name.includes("片")) return "activity-1";
  if (name.includes("短剧") || name.includes("剧")) return "activity-2";
  return "activity-0";
}

export type Application = {
  id: string;
  name: string;
  phone: string;
  type: ApplicationType;
  target: string;
  note: string;
  appliedAt: string;
  status: ApplicationStatus;
  roleHint: string;
};

export const TEAM = {
  name: "创意工作室团队",
  plan: "团队旗舰版",
  role: "团队创建者" as TeamRole,
  creator: "创意工作室",
  createdAt: "2026-01-08",
  seatsUsed: 8,
  seatsTotal: 10,
  subscriptionDate: "2026-11-08",
  subscriptionDaysLeft: 12,
  remainingPoints: 912483,
  totalPoints: 913643,
  allocatedQuota: 9000,
  pendingQuota: 903483,
  storageUsedLabel: "3.87 TB",
  storageTotalLabel: "10.00 TB",
  storageUsedGb: 3866,
  storageTotalGb: 10000,
};

export const STORAGE_CATEGORIES = [
  { key: "video", name: "视频", desc: "生成成片、上传素材", count: "1,284 个", size: "1.92 TB" },
  { key: "image", name: "图片", desc: "分镜、角色、场景图", count: "9,630 张", size: "820 GB" },
  { key: "canvas", name: "画布工程", desc: "画布节点与中间产物", count: "46 个", size: "540 GB" },
  { key: "audio", name: "音频", desc: "配音、音效、BGM", count: "2,105 段", size: "260 GB" },
  { key: "doc", name: "剧本与文档", desc: "剧本、字幕、台账", count: "318 份", size: "86 GB" },
  { key: "other", name: "其他", desc: "缓存与回收站", count: "—", size: "240 GB" },
];

export const MEMBERS: Member[] = [
  {
    id: "SIM-USER-001",
    name: "创意工作室",
    role: "团队创建者",
    isSelf: true,
    joinedAt: "2026-01-08",
    totalUsed: 1280,
    projects: [
      { id: "SIM-PROJECT-A", name: "都市情感短剧", role: "管理员", monthlyUsed: 520 },
      { id: "SIM-PROJECT-B", name: "品牌宣传片", role: "管理员", monthlyUsed: 0 },
    ],
  },
  {
    id: "SIM-USER-002",
    name: "林晓舟",
    role: "管理员",
    joinedAt: "2026-01-15",
    totalUsed: 640,
    projects: [
      { id: "SIM-PROJECT-C", name: "古风悬疑漫剧", role: "管理员", monthlyUsed: 96 },
      { id: "SIM-PROJECT-A", name: "都市情感短剧", role: "编辑", monthlyUsed: 330 },
      { id: "SIM-PROJECT-B", name: "品牌宣传片", role: "编辑", monthlyUsed: 40 },
    ],
  },
  {
    id: "SIM-USER-005",
    name: "周衡",
    role: "成员",
    joinedAt: "2026-01-22",
    totalUsed: 300,
    projects: [
      { id: "SIM-PROJECT-A", name: "都市情感短剧", role: "编辑", monthlyUsed: 124 },
      { id: "SIM-PROJECT-C", name: "古风悬疑漫剧", role: "编辑", monthlyUsed: 60 },
    ],
  },
  {
    id: "SIM-USER-003",
    name: "陈可",
    role: "成员",
    joinedAt: "2026-02-02",
    totalUsed: 210,
    projects: [
      { id: "SIM-PROJECT-B", name: "品牌宣传片", role: "编辑", monthlyUsed: 70 },
      { id: "SIM-PROJECT-C", name: "古风悬疑漫剧", role: "编辑", monthlyUsed: 32 },
    ],
  },
  {
    id: "SIM-USER-004",
    name: "苏晴",
    role: "成员",
    joinedAt: "2026-02-18",
    totalUsed: 0,
    projects: [{ id: "SIM-PROJECT-A", name: "都市情感短剧", role: "查看", monthlyUsed: 0 }],
  },
  {
    id: "SIM-USER-006",
    name: "江澄",
    role: "成员",
    joinedAt: "2026-02-10",
    totalUsed: 150,
    projects: [{ id: "SIM-PROJECT-B", name: "品牌宣传片", role: "编辑", monthlyUsed: 58 }],
  },
  {
    id: "SIM-USER-007",
    name: "许晚",
    role: "成员",
    joinedAt: "2026-02-26",
    totalUsed: 120,
    projects: [{ id: "SIM-PROJECT-B", name: "品牌宣传片", role: "编辑", monthlyUsed: 58 }],
  },
  {
    id: "SIM-USER-008",
    name: "顾宁",
    role: "成员",
    joinedAt: "2026-03-05",
    totalUsed: 0,
    projects: [{ id: "SIM-PROJECT-B", name: "品牌宣传片", role: "查看", monthlyUsed: 0 }],
  },
];

export const PROJECTS: Project[] = [
  {
    id: "SIM-PROJECT-A",
    name: "都市情感短剧",
    creditMode: "独立额度",
    creditTotal: 6000,
    creditRemaining: 3600,
    creditLine: "独立额度 · 项目总额度 6,000｜项目剩余 3,600",
    memberCount: 4,
    manager: "创意工作室",
    managers: ["创意工作室", "林晓舟"],
    createdAt: "2026-03-01",
    enabled: true,
    cover: "activity-2",
  },
  {
    id: "SIM-PROJECT-B",
    name: "品牌宣传片",
    creditMode: "团队共享积分",
    creditLine: "团队共享积分池｜团队剩余 912,483",
    memberCount: 6,
    manager: "创意工作室",
    managers: ["创意工作室", "林晓舟", "周予安"],
    createdAt: "2026-03-12",
    enabled: true,
    cover: "activity-1",
  },
  {
    id: "SIM-PROJECT-C",
    name: "古风悬疑漫剧",
    creditMode: "独立额度",
    creditTotal: 3000,
    creditRemaining: 2812,
    creditLine: "独立额度 · 项目总额度 3,000｜项目剩余 2,812",
    memberCount: 3,
    manager: "林晓舟",
    createdAt: "2026-03-20",
    enabled: true,
    cover: "activity-6",
  },
];

export const APPLICATIONS_SEED: Application[] = [
  {
    id: "SIM-APP-1",
    name: "周予安",
    phone: "138****6210",
    type: "项目申请",
    target: "都市情感短剧",
    note: "希望参与短剧制作",
    appliedAt: "2026-03-18 09:12",
    status: "待审核",
    roleHint: "项目成员·编辑",
  },
  {
    id: "SIM-APP-1B",
    name: "周予安",
    phone: "138****6210",
    type: "项目申请",
    target: "品牌宣传片",
    note: "希望参与宣传片",
    appliedAt: "2026-03-18 09:20",
    status: "待审核",
    roleHint: "项目成员·查看",
  },
  {
    id: "SIM-APP-2",
    name: "沈一禾",
    phone: "186****9033",
    type: "项目申请",
    target: "都市情感短剧",
    note: "可负责分镜与素材整理",
    appliedAt: "2026-03-17 16:40",
    status: "待审核",
    roleHint: "项目成员·编辑",
  },
  {
    id: "SIM-APP-3",
    name: "何予",
    phone: "159****4412",
    type: "团队申请",
    target: "创意工作室团队",
    note: "通过邀请链接申请加入团队",
    appliedAt: "2026-03-16 11:05",
    status: "已通过",
    roleHint: "项目成员·编辑",
  },
];

export function fmt(n: number) {
  return n.toLocaleString("en-US");
}

export function pct(part: number, total: number) {
  if (!total) return "0%";
  const value = (part / total) * 100;
  return value > 0 && value < 0.1 ? "<0.1%" : `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

/** One line describing where a project's credits come from, localised by the caller's `tr`. */
export function creditLineText(
  project: Pick<Project, "creditTotal" | "creditRemaining">,
  tr: (zh: string, ...args: Array<string | number>) => string,
) {
  if (project.creditTotal === undefined || project.creditRemaining === undefined) {
    return tr("团队积分池｜团队剩余 {0}", fmt(TEAM.remainingPoints));
  }
  return tr("项目总额度 {0}｜项目剩余 {1}", fmt(project.creditTotal), fmt(project.creditRemaining));
}

export function monthUsed(member: Member) {
  return member.projects.reduce((sum, project) => sum + project.monthlyUsed, 0);
}

export function roleTone(role: TeamRole): "info" | "neutral" {
  return role === "团队创建者" || role === "管理员" ? "info" : "neutral";
}

export function creditTone(mode: CreditMode): "info" | "neutral" {
  return mode === "独立额度" ? "info" : "neutral";
}

export function applicationTone(status: ApplicationStatus): "warning" | "success" | "neutral" {
  if (status === "待审核") return "warning";
  if (status === "已通过") return "success";
  return "neutral";
}

export type ProjectMember = {
  id: string;
  name: string;
  teamRole: TeamRole;
  role: ProjectRole;
  isSelf?: boolean;
  joinedAt: string;
  monthlyUsed: number;
};

/** Members who take part in a project, with their role and spend inside it. */
export function membersOfProject(projectId: string): ProjectMember[] {
  const rows: ProjectMember[] = [];
  for (const member of MEMBERS) {
    const link = member.projects.find((item) => item.id === projectId);
    if (!link) continue;
    rows.push({
      id: member.id,
      name: member.name,
      teamRole: member.role,
      role: link.role,
      isSelf: member.isSelf,
      joinedAt: member.joinedAt,
      monthlyUsed: link.monthlyUsed,
    });
  }
  if (rows.length === 0 && projectId.startsWith("NEW-")) {
    // Projects created in the prototype start with the team owner as their only member.
    const owner = MEMBERS.find((member) => member.isSelf);
    if (owner) {
      rows.push({
        id: owner.id,
        name: owner.name,
        teamRole: owner.role,
        role: "管理员",
        isSelf: owner.isSelf,
        joinedAt: owner.joinedAt,
        monthlyUsed: 0,
      });
    }
  }
  const rank: Record<ProjectRole, number> = { 管理员: 0, 编辑: 1, 查看: 2 };
  return rows.sort((a, b) => rank[a.role] - rank[b.role] || b.monthlyUsed - a.monthlyUsed);
}

export type UsageKind = "视频生成" | "图片生成" | "配音合成" | "画布工作流";

export type UsageRecord = {
  id: string;
  at: string;
  memberId: string;
  memberName: string;
  kind: UsageKind;
  points: number;
};

const USAGE_KINDS: UsageKind[] = ["视频生成", "图片生成", "配音合成", "画布工作流"];

/**
 * Prototype ledger. Each member's monthly spend is split into up to three records
 * so the per-member totals always add up to what the project page shows.
 */
export function usageOfProject(projectId: string): UsageRecord[] {
  const out: UsageRecord[] = [];
  let seed = 0;
  for (const member of membersOfProject(projectId)) {
    if (member.monthlyUsed <= 0) continue;
    const parts = member.monthlyUsed >= 200 ? 3 : member.monthlyUsed >= 60 ? 2 : 1;
    let left = member.monthlyUsed;
    for (let index = 0; index < parts; index += 1) {
      const points = index === parts - 1 ? left : Math.round((left / (parts - index)) * (index % 2 === 0 ? 1.25 : 0.8));
      left -= points;
      seed += 1;
      const day = 1 + ((seed * 7) % 24);
      const hour = 9 + ((seed * 5) % 10);
      const minute = (seed * 13) % 60;
      out.push({
        id: `${projectId}-${member.id}-${index}`,
        at: `2026-11-${String(day).padStart(2, "0")} ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
        memberId: member.id,
        memberName: member.name,
        kind: USAGE_KINDS[(seed + index) % USAGE_KINDS.length],
        points,
      });
    }
  }
  return out.sort((a, b) => (a.at < b.at ? 1 : -1));
}
