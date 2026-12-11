import { useSyncExternalStore } from "react";
import { filesOf, type FileKind, type ProjectFile, type SpaceProject } from "./spaceData";

/**
 * Files a user creates or edits inside a project. Stored per project in
 * localStorage so they survive a reload. Seeded files still come from `filesOf`,
 * with optional patches / removals layered on top.
 */

type ProjectFileBucket = {
  added: ProjectFile[];
  removed: string[];
  patched: Record<string, Partial<ProjectFile>>;
};

type Extra = Record<string, ProjectFileBucket | ProjectFile[]>;
const STORAGE_KEY = "uiarc-space-files";

function emptyBucket(): ProjectFileBucket {
  return { added: [], removed: [], patched: {} };
}

function normalize(entry: ProjectFileBucket | ProjectFile[] | undefined): ProjectFileBucket {
  if (!entry) return emptyBucket();
  if (Array.isArray(entry)) return { added: entry, removed: [], patched: {} };
  return {
    added: entry.added ?? [],
    removed: entry.removed ?? [],
    patched: entry.patched ?? {},
  };
}

function readInitial(): Extra {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Extra;
  } catch {
    /* ignore */
  }
  return {};
}

let state: Extra = readInitial();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot() {
  return state;
}

function commit(next: Extra) {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener());
}

function writeBucket(projectId: string, bucket: ProjectFileBucket) {
  commit({ ...state, [projectId]: bucket });
}

export function useExtraFiles(): Extra {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

/** Every file in a project: seeded + user-created, minus removals, with patches. */
export function allProjectFiles(project: SpaceProject, extra: Extra): ProjectFile[] {
  const bucket = normalize(extra[project.id]);
  const seeds = filesOf(project)
    .filter((file) => !bucket.removed.includes(file.id))
    .map((file) => applyPatch(file, bucket.patched[file.id]));
  const added = bucket.added
    .filter((file) => !bucket.removed.includes(file.id))
    .map((file) => applyPatch(file, bucket.patched[file.id]));
  return [...seeds, ...added];
}

function applyPatch(file: ProjectFile, patch?: Partial<ProjectFile>): ProjectFile {
  return patch ? { ...file, ...patch, id: file.id } : file;
}

const NAMES: Record<FileKind, (n: number) => { zh: string; en: string }> = {
  episode: (n) => ({ zh: `第 ${n} 集`, en: `Episode ${n}` }),
  canvas: (n) =>
    n === 1 ? { zh: "总览画布", en: "Overview canvas" } : { zh: `分镜画布 ${n - 1}`, en: `Storyboard canvas ${n - 1}` },
  short: (n) => ({ zh: `短视频 ${n}`, en: `Short ${n}` }),
  script: (n) => ({ zh: `剧本 ${n}`, en: `Script ${n}` }),
};

export function addProjectFile(project: SpaceProject, kind: FileKind): ProjectFile {
  const bucket = normalize(state[project.id]);
  const existing = allProjectFiles(project, state).filter((file) => file.kind === kind).length;
  const file: ProjectFile = {
    id: `${project.id}-new-${kind}-${Date.now().toString(36)}`,
    kind,
    name: NAMES[kind](existing + 1),
    status: "draft",
    progress: 0,
    editedMin: 0,
  };
  writeBucket(project.id, { ...bucket, added: [...bucket.added, file] });
  return file;
}

export function renameProjectFile(
  project: SpaceProject,
  fileId: string,
  name: { zh: string; en: string },
): ProjectFile | undefined {
  return patchProjectFile(project, fileId, { name, editedMin: 0 });
}

export function setProjectFileCover(project: SpaceProject, fileId: string, cover: string): ProjectFile | undefined {
  return patchProjectFile(project, fileId, { cover, editedMin: 0 });
}

export function deleteProjectFile(project: SpaceProject, fileId: string): boolean {
  const bucket = normalize(state[project.id]);
  if (bucket.removed.includes(fileId)) return false;
  const nextAdded = bucket.added.filter((file) => file.id !== fileId);
  const nextPatched = { ...bucket.patched };
  delete nextPatched[fileId];
  writeBucket(project.id, {
    added: nextAdded,
    removed: [...bucket.removed, fileId],
    patched: nextPatched,
  });
  return true;
}

export type MoveResult = {
  /** The copies now living in the target project (new ids). */
  moved: ProjectFile[];
  /** Put everything back where it was (prototype: restores the source files, drops the copies). */
  undo: () => void;
};

function omit<T>(record: Record<string, T>, keys: string[]): Record<string, T> {
  const next = { ...record };
  for (const key of keys) delete next[key];
  return next;
}

/**
 * Move one or more files into another project (prototype: add a copy to the target,
 * remove the originals from the source). Returns a handle that can undo the move.
 */
export function moveProjectFiles(
  from: SpaceProject,
  to: SpaceProject,
  fileIds: string[],
): MoveResult | undefined {
  if (from.id === to.id) return undefined;
  const sources = allProjectFiles(from, state).filter((file) => fileIds.includes(file.id));
  if (sources.length === 0) return undefined;

  const ids = sources.map((file) => file.id);
  const stamp = Date.now().toString(36);
  const moved: ProjectFile[] = sources.map((file, index) => ({
    ...file,
    id: `${to.id}-moved-${stamp}-${index}`,
    editedMin: 0,
  }));

  const fromBucket = normalize(state[from.id]);
  const toBucket = normalize(state[to.id]);
  const originalAdded = fromBucket.added.filter((file) => ids.includes(file.id));
  const originalPatched: Record<string, Partial<ProjectFile>> = {};
  for (const id of ids) if (fromBucket.patched[id]) originalPatched[id] = fromBucket.patched[id];
  const newlyRemoved = ids.filter((id) => !fromBucket.removed.includes(id));

  commit({
    ...state,
    [from.id]: {
      added: fromBucket.added.filter((file) => !ids.includes(file.id)),
      removed: [...fromBucket.removed, ...newlyRemoved],
      patched: omit(fromBucket.patched, ids),
    },
    [to.id]: { ...toBucket, added: [...toBucket.added, ...moved] },
  });

  const movedIds = moved.map((file) => file.id);
  return {
    moved,
    undo() {
      const toNow = normalize(state[to.id]);
      const fromNow = normalize(state[from.id]);
      commit({
        ...state,
        [to.id]: {
          ...toNow,
          added: toNow.added.filter((file) => !movedIds.includes(file.id)),
          patched: omit(toNow.patched, movedIds),
        },
        [from.id]: {
          added: [...fromNow.added, ...originalAdded],
          removed: fromNow.removed.filter((id) => !newlyRemoved.includes(id)),
          patched: { ...fromNow.patched, ...originalPatched },
        },
      });
    },
  };
}

export type HandOverResult = { undo: () => void };

/** Hand files over to a member (prototype: tags each file with the new holder). Can be undone. */
export function handOverProjectFiles(
  project: SpaceProject,
  fileIds: string[],
  to: string,
): HandOverResult | undefined {
  const current = allProjectFiles(project, state).filter((file) => fileIds.includes(file.id));
  if (current.length === 0) return undefined;
  const previous = current.map((file) => ({ id: file.id, handedTo: file.handedTo, editedMin: file.editedMin }));
  for (const file of current) patchProjectFile(project, file.id, { handedTo: to, editedMin: 0 });
  return {
    undo() {
      for (const item of previous) {
        patchProjectFile(project, item.id, { handedTo: item.handedTo, editedMin: item.editedMin });
      }
    },
  };
}

function patchProjectFile(
  project: SpaceProject,
  fileId: string,
  patch: Partial<ProjectFile>,
): ProjectFile | undefined {
  const current = allProjectFiles(project, state).find((file) => file.id === fileId);
  if (!current) return undefined;
  const bucket = normalize(state[project.id]);
  const inAdded = bucket.added.some((file) => file.id === fileId);
  if (inAdded) {
    writeBucket(project.id, {
      ...bucket,
      added: bucket.added.map((file) => (file.id === fileId ? { ...file, ...patch, id: file.id } : file)),
    });
  } else {
    writeBucket(project.id, {
      ...bucket,
      patched: { ...bucket.patched, [fileId]: { ...bucket.patched[fileId], ...patch } },
    });
  }
  return { ...current, ...patch, id: fileId };
}
