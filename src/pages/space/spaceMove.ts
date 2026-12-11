import { PROJECTS_SEED, type SpaceProject } from "./spaceData";
import { PERSONAL_KEY, TEAM_KEY } from "./spaceProjectStore";
import { seedTeamSpaceProjects } from "./teamSpace";

export type MoveGroup = "personal" | "team";
export type MoveTarget = { project: SpaceProject; group: MoveGroup };

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* ignore */
  }
  return fallback;
}

/** The project list of the team that owns `currentId`, or undefined for a personal project. */
function teamListOf(currentId: string): SpaceProject[] | undefined {
  const stored = Object.values(readJson<Record<string, SpaceProject[]>>(TEAM_KEY, {}));
  const own = stored.find((list) => list.some((project) => project.id === currentId));
  if (own) return own;
  const seed = seedTeamSpaceProjects("");
  return seed.some((project) => project.id === currentId) ? seed : undefined;
}

/** True when the project belongs to a team: files there can only be handed over inside that team. */
export function isTeamProject(currentId: string): boolean {
  return teamListOf(currentId) !== undefined;
}

/**
 * Projects a file can be moved into. Inside a team project that is only the other
 * (non-trashed) projects of the same team; from a personal project it is every known
 * project, grouped into personal and team spaces.
 */
export function listMoveTargets(currentId: string): MoveTarget[] {
  const teamList = teamListOf(currentId);
  if (teamList) {
    return teamList
      .filter((project) => project.id !== currentId && project.trashedDays == null)
      .map((project) => ({ project, group: "team" as const }));
  }
  const personal = readJson<SpaceProject[]>(PERSONAL_KEY, []);
  const teams = Object.values(readJson<Record<string, SpaceProject[]>>(TEAM_KEY, {})).flat();
  const map = new Map<string, MoveTarget>();
  const add = (projects: SpaceProject[], group: MoveGroup) => {
    for (const project of projects) {
      if (project.id === currentId || project.trashedDays != null || map.has(project.id)) continue;
      map.set(project.id, { project, group });
    }
  };
  add(PROJECTS_SEED, "personal");
  add(personal, "personal");
  add(teams, "team");
  add(seedTeamSpaceProjects(""), "team");
  return [...map.values()];
}
