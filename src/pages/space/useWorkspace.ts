import { useSyncExternalStore } from "react";
import { PERSONAL, SEED_TEAM_ID, useTeamIdentity } from "@/pages/team/teamStore";
import { PROJECTS_SEED, type SpaceProject } from "./spaceData";
import { PERSONAL_KEY, TEAM_KEY } from "./spaceProjectStore";
import { seedTeamSpaceProjects } from "./teamSpace";

/*
 * Which project is "current" in each space (personal / one entry per team). The top-bar workspace
 * switcher and the create panels' project chips both read and write it, so they stay in sync.
 */

const ACTIVE_KEY = "uiarc-active-project";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* ignore */
  }
  return fallback;
}

let activeBySpace: Record<string, string> = readJson(ACTIVE_KEY, {});
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setActiveProject(spaceId: string, projectId: string | null) {
  const next = { ...activeBySpace };
  if (projectId) next[spaceId] = projectId;
  else delete next[spaceId];
  activeBySpace = next;
  try {
    window.localStorage.setItem(ACTIVE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener());
}

/** Live (non-trashed) projects of a space: the personal space or one team. */
export function projectsOfSpace(spaceId: string, teamName: string): SpaceProject[] {
  const alive = (list: SpaceProject[]) => list.filter((project) => project.trashedDays == null);
  if (spaceId === PERSONAL) {
    return alive(readJson<SpaceProject[] | null>(PERSONAL_KEY, null) ?? PROJECTS_SEED);
  }
  const stored = readJson<Record<string, SpaceProject[]>>(TEAM_KEY, {})[spaceId];
  if (stored) return alive(stored);
  return spaceId === SEED_TEAM_ID ? alive(seedTeamSpaceProjects(teamName)) : [];
}

export function useWorkspace() {
  const identity = useTeamIdentity();
  const map = useSyncExternalStore(
    subscribe,
    () => activeBySpace,
    () => activeBySpace,
  );
  const spaceId = identity.active;
  const spaceName = identity.activeTeam?.name ?? "";
  const projects = projectsOfSpace(spaceId, spaceName);
  /* A project is always selected: the picked one, else the most recently edited. */
  const activeProject =
    projects.find((project) => project.id === map[spaceId]) ??
    [...projects].sort((a, b) => a.editedMin - b.editedMin)[0] ??
    null;
  return {
    identity,
    spaceId,
    projects,
    /** Null only when the space has no projects at all. */
    activeProject,
    setActiveProject: (projectId: string | null) => setActiveProject(spaceId, projectId),
  };
}
