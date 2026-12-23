import { useMemo, useSyncExternalStore } from "react";
import { PROJECTS, TEAM, projectCoverId, type CreditMode, type Project, type TeamRole } from "./teamData";

/**
 * Operations the team admin performs in the prototype: quota settings, new projects
 * and pending invitations. They are stored in localStorage, layered on top of the
 * static seed data in `teamData.ts`, and every team page reads the merged result.
 */

export type QuotaSetting = number | "shared";

type ProjectEdit = Partial<Pick<Project, "name" | "cover">>;

export type Invite = {
  id: string;
  /** Email or phone the invitation was sent to. */
  contact: string;
  role: Exclude<TeamRole, "团队创建者">;
  invitedAt: string;
};

type OpsState = {
  /** Per project quota overrides for seed projects and created ones. */
  quotas: Record<string, QuotaSetting>;
  created: Project[];
  /** Renames and cover changes, keyed by project id. */
  edits: Record<string, ProjectEdit>;
  invites: Invite[];
  defaultQuota: QuotaSetting;
};

const KEY = "uiarc-team-ops";
export const DEFAULT_QUOTA_OPTIONS = [1000, 2000, 5000] as const;

function initial(): OpsState {
  return { quotas: {}, created: [], edits: {}, invites: [], defaultQuota: 2000 };
}

function read(): OpsState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<OpsState>;
      return {
        quotas: parsed.quotas && typeof parsed.quotas === "object" ? parsed.quotas : {},
        created: Array.isArray(parsed.created) ? parsed.created : [],
        edits: parsed.edits && typeof parsed.edits === "object" ? parsed.edits : {},
        invites: Array.isArray(parsed.invites) ? parsed.invites : [],
        defaultQuota: parsed.defaultQuota === "shared" || typeof parsed.defaultQuota === "number" ? parsed.defaultQuota : 2000,
      };
    }
  } catch {
    /* ignore */
  }
  return initial();
}

let state: OpsState = read();
const listeners = new Set<() => void>();

function commit(next: OpsState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot() {
  return state;
}

function today() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function now() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${today()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Points a project has already spent against its dedicated quota. */
export function quotaUsedOf(project: Project) {
  if (project.creditTotal === undefined || project.creditRemaining === undefined) return 0;
  return Math.max(0, project.creditTotal - project.creditRemaining);
}

function withQuota(base: Project, setting: QuotaSetting | undefined): Project {
  if (setting === undefined) return base;
  if (setting === "shared") {
    return {
      ...base,
      creditMode: "团队共享积分",
      creditTotal: undefined,
      creditRemaining: undefined,
      creditLine: "团队共享积分池",
    };
  }
  const used = quotaUsedOf(base);
  return {
    ...base,
    creditMode: "独立额度",
    creditTotal: setting,
    creditRemaining: Math.max(0, setting - used),
    creditLine: "独立额度",
  };
}

export type TeamOps = {
  projects: Project[];
  invites: Invite[];
  defaultQuota: QuotaSetting;
  seatsUsed: number;
  seatsFree: number;
  allocatedQuota: number;
};

function derive(source: OpsState): TeamOps {
  const projects = [...PROJECTS, ...source.created].map((project) =>
    withQuota({ ...project, ...source.edits[project.id] }, source.quotas[project.id]),
  );
  const seatsUsed = TEAM.seatsUsed + source.invites.length;
  return {
    projects,
    invites: source.invites,
    defaultQuota: source.defaultQuota,
    seatsUsed,
    seatsFree: Math.max(0, TEAM.seatsTotal - seatsUsed),
    allocatedQuota: projects.reduce((sum, project) => sum + (project.creditTotal ?? 0), 0),
  };
}

export function useTeamOps(): TeamOps {
  const current = useSyncExternalStore(subscribe, snapshot, snapshot);
  return useMemo(() => derive(current), [current]);
}

/** Non-hook read, for code outside React components. */
export function getTeamProjects(): Project[] {
  return derive(state).projects;
}

/** Saves the quota of every project (and the default for new projects) in one step. */
export function saveQuotas(quotas: Record<string, QuotaSetting>, defaultQuota: QuotaSetting) {
  commit({ ...state, quotas: { ...state.quotas, ...quotas }, defaultQuota });
}

export function createTeamProject(input: { name: string; mode: CreditMode; quota: number }): Project {
  const independent = input.mode === "独立额度";
  const project: Project = {
    id: `NEW-${Date.now().toString(36)}`,
    name: input.name.trim(),
    creditMode: input.mode,
    creditLine: independent ? "独立额度" : "团队共享积分池",
    creditTotal: independent ? input.quota : undefined,
    creditRemaining: independent ? input.quota : undefined,
    memberCount: 1,
    manager: TEAM.name.replace(/团队$/, ""),
    createdAt: today(),
    enabled: true,
    cover: projectCoverId(input.name.trim()),
  };
  commit({ ...state, created: [...state.created, project] });
  return project;
}

export function updateTeamProject(id: string, edit: ProjectEdit) {
  commit({ ...state, edits: { ...state.edits, [id]: { ...state.edits[id], ...edit } } });
}

export type InviteResult = "ok" | "empty" | "invalid" | "duplicate" | "full";

export function inviteMember(contactRaw: string, role: Invite["role"]): InviteResult {
  const contact = contactRaw.trim();
  if (!contact) return "empty";
  const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const looksLikePhone = /^\+?[\d\s-]{6,}$/.test(contact);
  if (!looksLikeEmail && !looksLikePhone) return "invalid";
  if (state.invites.some((item) => item.contact.toLowerCase() === contact.toLowerCase())) return "duplicate";
  if (TEAM.seatsUsed + state.invites.length >= TEAM.seatsTotal) return "full";
  const invite: Invite = { id: `INV-${Date.now().toString(36)}`, contact, role, invitedAt: now() };
  commit({ ...state, invites: [...state.invites, invite] });
  return "ok";
}

export function revokeInvite(id: string) {
  commit({ ...state, invites: state.invites.filter((item) => item.id !== id) });
}
