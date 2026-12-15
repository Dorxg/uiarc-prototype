import { membersOfProject, TEAM } from "@/pages/team/teamData";
import { TEAM_EN } from "@/pages/team/teamEn";
import { getTeamProjects } from "@/pages/team/teamOpsStore";
import { KIND_HUE, type SpaceProject } from "./spaceData";

/**
 * Projects of the seed team, shaped like personal space projects so the same
 * list and detail pages can render them. Read-only in the prototype.
 */
export function seedTeamSpaceProjects(teamName: string): SpaceProject[] {
  return getTeamProjects().map((project, index) => {
    const members = membersOfProject(project.id);
    const self = members.find((member) => member.isSelf);
    const admin = members.find((member) => member.role === "管理员");
    const collaborators = members
      .filter((member) => !member.isSelf)
      .map((member) => TEAM_EN[member.name] ?? member.name);
    const kind = project.creditMode === "独立额度" ? "film" : "short";
    // Admin on the project → “created by me”; otherwise treat as joined/shared.
    const ownerName = admin?.name ?? teamName;
    const owner: SpaceProject["owner"] =
      self?.role === "管理员" ? "me" : { zh: ownerName, en: TEAM_EN[ownerName] ?? ownerName };
    return {
      id: project.id,
      name: { zh: project.name, en: TEAM_EN[project.name] ?? project.name },
      kind,
      status: project.enabled ? "done" : "draft",
      progress: 100,
      editedMin: 90 + index * 420,
      hue: KIND_HUE[kind],
      owner,
      collaborators,
      items: 8 + index * 6,
      creditMode: project.creditMode,
      creditRemaining: project.creditRemaining ?? TEAM.remainingPoints,
      creditTotal: project.creditTotal ?? TEAM.remainingPoints,
    };
  });
}

/** Looks a team project up by id, so detail pages work on a fresh load. */
export function findSeedTeamProject(projectId: string): SpaceProject | undefined {
  return seedTeamSpaceProjects("").find((project) => project.id === projectId);
}
