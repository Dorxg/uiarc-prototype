import { useSyncExternalStore } from "react";
import { TEAM } from "./teamData";

/**
 * Shared identity state for the space and team modules.
 *
 * - "personal" is the personal space.
 * - The seed team is the team the prototype starts with.
 * - Teams created in the prototype are kept in localStorage so they survive reloads.
 */

export type TeamEntry = {
  id: string;
  name: string;
  intro: string;
  /** The team that came with the prototype data. */
  seed?: boolean;
};

export const PERSONAL = "personal";
export const SEED_TEAM_ID = "seed";

const SEED_TEAM: TeamEntry = { id: SEED_TEAM_ID, name: TEAM.name, intro: "", seed: true };
const STORAGE_KEY = "uiarc-team-identity";

type StoreState = { teams: TeamEntry[]; active: string };

function readInitial(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoreState>;
      const teams = Array.isArray(parsed.teams) ? parsed.teams.filter((t) => t && t.id && t.name) : [];
      const active = typeof parsed.active === "string" ? parsed.active : PERSONAL;
      return { teams, active };
    }
  } catch {
    /* ignore */
  }
  return { teams: [], active: PERSONAL };
}

let state: StoreState = readInitial();
const listeners = new Set<() => void>();

function commit(next: StoreState) {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** All teams the user belongs to, seed team first. */
export function allTeams(snapshot: StoreState = state): TeamEntry[] {
  return [SEED_TEAM, ...snapshot.teams];
}

export function setActiveIdentity(id: string) {
  const known = id === PERSONAL || allTeams().some((team) => team.id === id);
  if (!known || state.active === id) return;
  commit({ ...state, active: id });
}

export function createTeam(name: string, intro: string): TeamEntry {
  const team: TeamEntry = {
    id: `team-${Date.now().toString(36)}`,
    name: name.trim(),
    intro: intro.trim(),
  };
  commit({ teams: [...state.teams, team], active: team.id });
  return team;
}

export type TeamIdentity = {
  teams: TeamEntry[];
  /** `PERSONAL` or a team id. */
  active: string;
  /** The active team, or null when the personal space is active. */
  activeTeam: TeamEntry | null;
};

function snapshotOf(): StoreState {
  return state;
}

export function useTeamIdentity(): TeamIdentity {
  const snapshot = useSyncExternalStore(subscribe, snapshotOf, snapshotOf);
  const teams = allTeams(snapshot);
  const activeTeam = teams.find((team) => team.id === snapshot.active) ?? null;
  return { teams, active: snapshot.active, activeTeam };
}
