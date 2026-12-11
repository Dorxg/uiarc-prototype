import { MEMBERS } from "@/pages/team/teamData";
import type { SpaceProject } from "./spaceData";

const FALLBACK_MEMBERS = ["林晓舟", "周衡", "陈可"];

/** People a project (or one of its files) can be handed over to. Prototype data. */
export function transferTargetsOf(project: SpaceProject): string[] {
  const names = [...project.collaborators, ...FALLBACK_MEMBERS];
  return [...new Set(names)];
}

/**
 * Who can take over a whole project: the team's members when it lives in the team space,
 * otherwise its collaborators. The current owner is never offered.
 */
export function projectTransferTargets(project: SpaceProject, inTeamSpace: boolean): string[] {
  const names = inTeamSpace
    ? MEMBERS.filter((member) => !member.isSelf).map((member) => member.name)
    : transferTargetsOf(project);
  const owner = project.owner === "me" ? null : project.owner.zh;
  return [...new Set(names)].filter((name) => name !== owner);
}
