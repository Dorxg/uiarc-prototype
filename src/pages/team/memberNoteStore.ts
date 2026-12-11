import { useSyncExternalStore } from "react";

/*
 * Admin-only remarks on team members (prototype). One remark per member, shared by the team
 * member list and every project member list, persisted in localStorage.
 */

const KEY = "uiarc-member-notes";
export const NOTE_MAX = 20;

type Notes = Record<string, string>;

const SEED: Notes = { "SIM-USER-002": "负责古风漫剧，对接外包团队" };

function readInitial(): Notes {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Notes;
  } catch {
    /* ignore corrupt storage */
  }
  return SEED;
}

let notes: Notes = readInitial();
const listeners = new Set<() => void>();

function emit() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(notes));
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((listener) => listener());
}

export function setMemberNote(memberId: string, note: string) {
  const text = note.trim().slice(0, NOTE_MAX);
  const next = { ...notes };
  if (text) next[memberId] = text;
  else delete next[memberId];
  notes = next;
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useMemberNotes(): Notes {
  return useSyncExternalStore(subscribe, () => notes, () => notes);
}
