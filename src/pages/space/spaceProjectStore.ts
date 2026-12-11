import { useEffect, useState } from "react";
import type { SpaceProject } from "./spaceData";

/*
 * Prototype persistence for projects the user created or changed (duplicate, trash, ...).
 * Personal and team spaces keep separate lists; both live in localStorage so a reload,
 * or opening a project in its own page, still finds them.
 */

export const PERSONAL_KEY = "uiarc-space-projects";
export const TEAM_KEY = "uiarc-space-team-projects";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* corrupt or unavailable storage */
  }
  return fallback;
}

export function usePersistedState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => read(key, initial));
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  }, [key, value]);
  return [value, setValue] as const;
}

/** Look a project up among everything the user created, for pages opened directly. */
export function findStoredProject(id: string): SpaceProject | undefined {
  const personal = read<SpaceProject[]>(PERSONAL_KEY, []);
  const teams = Object.values(read<Record<string, SpaceProject[]>>(TEAM_KEY, {})).flat();
  return [...personal, ...teams].find((project) => project.id === id);
}
