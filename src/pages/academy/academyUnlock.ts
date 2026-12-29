import type { MemberPlan } from "./academyData";

const STORAGE_KEY = "uiarc-academy-unlocks";
const PLAN_RANK: Record<MemberPlan, number> = { basic: 1, pro: 2, creator: 3 };

/** Monthly free-unlock allowance by VIP tier (prototype). */
export const UNLOCK_QUOTA: Record<MemberPlan, number> = {
  basic: 2,
  pro: 3,
  creator: 5,
};

/**
 * Prototype viewer membership for academy gates.
 * Defaults to a paid Pro member so the free-unlock + quota UI is visible;
 * flip `paid` / `plan` in localStorage via setAcademyViewer for other states.
 */
export type AcademyViewer = {
  paid: boolean;
  plan: MemberPlan;
};

type UnlockState = {
  viewer: AcademyViewer;
  /** Course keys already unlocked this period. */
  unlocked: string[];
  /** Free unlocks already spent this period (capped by plan quota). */
  used: number;
};

const DEFAULT_VIEWER: AcademyViewer = { paid: true, plan: "pro" };

function read(): UnlockState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { viewer: { ...DEFAULT_VIEWER }, unlocked: [], used: 0 };
    const parsed = JSON.parse(raw) as Partial<UnlockState>;
    const plan = parsed.viewer?.plan;
    const validPlan = plan === "basic" || plan === "pro" || plan === "creator" ? plan : DEFAULT_VIEWER.plan;
    return {
      viewer: {
        paid: parsed.viewer?.paid ?? DEFAULT_VIEWER.paid,
        plan: validPlan,
      },
      unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked.filter((k) => typeof k === "string") : [],
      used: typeof parsed.used === "number" && parsed.used >= 0 ? Math.floor(parsed.used) : 0,
    };
  } catch {
    return { viewer: { ...DEFAULT_VIEWER }, unlocked: [], used: 0 };
  }
}

function write(state: UnlockState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* private mode / quota — keep in-memory only for this session */
  }
}

export function getAcademyViewer(): AcademyViewer {
  return read().viewer;
}

export function setAcademyViewer(viewer: AcademyViewer) {
  const state = read();
  write({ ...state, viewer });
}

export function isCourseUnlocked(courseKey: string): boolean {
  return read().unlocked.includes(courseKey);
}

/** Every unlocked course key, most recently unlocked first. */
export function getUnlockedCourseKeys(): string[] {
  return [...new Set(read().unlocked)].reverse();
}

export function unlockQuotaOf(plan: MemberPlan): number {
  return UNLOCK_QUOTA[plan];
}

export function unlockRemaining(): { left: number; total: number; used: number } {
  const state = read();
  const total = state.viewer.paid ? UNLOCK_QUOTA[state.viewer.plan] : 0;
  const used = Math.min(state.used, total);
  return { left: Math.max(0, total - used), total, used };
}

/** True when the viewer’s plan is high enough to free-unlock this course. */
export function canFreeUnlock(minPlan?: MemberPlan): boolean {
  const { paid, plan } = getAcademyViewer();
  if (!paid) return false;
  if (!minPlan) return true;
  return PLAN_RANK[plan] >= PLAN_RANK[minPlan];
}

/**
 * Spend one free unlock on a course. Returns false if already unlocked,
 * not eligible, or out of quota.
 */
export function spendFreeUnlock(courseKey: string, minPlan?: MemberPlan): boolean {
  if (isCourseUnlocked(courseKey)) return true;
  if (!canFreeUnlock(minPlan)) return false;
  const state = read();
  const total = UNLOCK_QUOTA[state.viewer.plan];
  if (state.used >= total) return false;
  write({
    ...state,
    used: state.used + 1,
    unlocked: [...state.unlocked, courseKey],
  });
  return true;
}

/** Unlock with points — does not consume the monthly free-unlock quota (prototype). */
export function redeemWithPoints(courseKey: string): boolean {
  if (isCourseUnlocked(courseKey)) return true;
  const state = read();
  write({ ...state, unlocked: [...state.unlocked, courseKey] });
  return true;
}

/** Prototype gate demos — switch these from the course page top bar. */
export type DemoScenario = "guest" | "free-unlock" | "exhausted" | "unlocked";

function withoutCourse(unlocked: string[], courseKey: string) {
  return unlocked.filter((key) => key !== courseKey);
}

/** Snap storage into a named demo so the gate can be reviewed without hunting localStorage. */
export function applyDemoScenario(courseKey: string, scenario: DemoScenario, minPlan: MemberPlan = "basic") {
  const state = read();
  const unlocked = withoutCourse(state.unlocked, courseKey);
  switch (scenario) {
    case "guest":
      write({ viewer: { paid: false, plan: "basic" }, unlocked, used: 0 });
      return;
    case "free-unlock":
      write({ viewer: { paid: true, plan: minPlan }, unlocked, used: 0 });
      return;
    case "exhausted":
      write({
        viewer: { paid: true, plan: minPlan },
        unlocked,
        used: UNLOCK_QUOTA[minPlan],
      });
      return;
    case "unlocked":
      write({
        viewer: { paid: true, plan: minPlan },
        unlocked: [...unlocked, courseKey],
        used: state.used,
      });
      return;
  }
}

/** Infer which demo chip matches current storage for this course. */
export function detectDemoScenario(courseKey: string, minPlan?: MemberPlan): DemoScenario {
  const state = read();
  if (state.unlocked.includes(courseKey)) return "unlocked";
  if (!state.viewer.paid) return "guest";
  const floor = minPlan ?? "basic";
  if (PLAN_RANK[state.viewer.plan] < PLAN_RANK[floor]) return "guest";
  const total = UNLOCK_QUOTA[state.viewer.plan];
  if (state.used >= total) return "exhausted";
  return "free-unlock";
}
