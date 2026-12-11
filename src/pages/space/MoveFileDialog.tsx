import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Button } from "@/components/arc/button/button";
import type { SpaceProject } from "./spaceData";
import { allProjectFiles, useExtraFiles } from "./spaceFileStore";
import { isTeamProject, listMoveTargets, type MoveGroup } from "./spaceMove";
import styles from "./MoveFileDialog.module.css";

type Lang = "zh" | "en";

const COPY = {
  zh: {
    title: "移动到…",
    teamTitle: "移交到…",
    teamHint: "团队项目的文件只能在同一团队的项目之间移交",
    subject: (what: string) => `移动：${what}`,
    search: "搜索项目",
    groups: { personal: "个人项目", team: "团队项目" } as Record<MoveGroup, string>,
    files: (n: number) => `${n} 个文件`,
    empty: "没有可移动到的其他项目",
    teamEmpty: "这个团队里没有其他项目可以移交",
    noMatch: "没有匹配的项目",
    cancel: "取消",
  },
  en: {
    title: "Move to…",
    teamTitle: "Hand over to…",
    teamHint: "Files in a team project can only be handed over to other projects in the same team",
    subject: (what: string) => `Moving: ${what}`,
    search: "Search projects",
    groups: { personal: "Personal", team: "Team" } as Record<MoveGroup, string>,
    files: (n: number) => `${n} ${n === 1 ? "file" : "files"}`,
    empty: "No other projects to move into",
    teamEmpty: "No other projects in this team to hand over to",
    noMatch: "No matching projects",
    cancel: "Cancel",
  },
};

/**
 * Pick the project a file (or several) should move into. Shared by the project page
 * (menu, selection bar) and the file page.
 */
export function MoveFileDialog({
  open,
  currentProjectId,
  subject,
  lang,
  onClose,
  onPick,
}: {
  open: boolean;
  currentProjectId: string;
  /** What is being moved, already localised: a file name, or "3 files". */
  subject: string;
  lang: Lang;
  onClose: () => void;
  onPick: (target: SpaceProject) => void;
}) {
  const copy = COPY[lang];
  const titleId = useId();
  const extra = useExtraFiles();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const targets = useMemo(() => (open ? listMoveTargets(currentProjectId) : []), [open, currentProjectId]);
  const teamOnly = useMemo(() => (open ? isTeamProject(currentProjectId) : false), [open, currentProjectId]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open, onClose]);

  if (!open) return null;

  const needle = query.trim().toLowerCase();
  const matches = targets.filter(({ project }) =>
    needle === "" ? true : `${project.name.zh} ${project.name.en}`.toLowerCase().includes(needle),
  );
  const groups = (["personal", "team"] as const)
    .map((group) => ({ group, items: matches.filter((target) => target.group === group) }))
    .filter((entry) => entry.items.length > 0);

  return createPortal(
    <div
      className={styles.backdrop}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className={styles.head}>
          <h2 id={titleId} className={styles.title}>
            {teamOnly ? copy.teamTitle : copy.title}
          </h2>
          <p className={styles.subject}>{copy.subject(subject)}</p>
          {teamOnly ? <p className={styles.subject}>{copy.teamHint}</p> : null}
        </header>

        <label className={styles.search}>
          <UseAnimIcon name="tools-search" size={14} hoverPlay={false} aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            placeholder={copy.search}
            aria-label={copy.search}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <div className={styles.list}>
          {targets.length === 0 ? (
            <p className={styles.empty}>{teamOnly ? copy.teamEmpty : copy.empty}</p>
          ) : groups.length === 0 ? (
            <p className={styles.empty}>{copy.noMatch}</p>
          ) : (
            groups.map(({ group, items }) => (
              <section key={group} className={styles.group} aria-label={copy.groups[group]}>
                <h3 className={styles.groupTitle}>{copy.groups[group]}</h3>
                {items.map(({ project }) => (
                  <button key={project.id} type="button" className={styles.row} onClick={() => onPick(project)}>
                    <span className={styles.rowIcon} aria-hidden="true">
                      <UseAnimIcon name="documents-folder" size={16} hoverPlay={false} />
                    </span>
                    <span className={styles.rowName}>{project.name[lang]}</span>
                    <span className={styles.rowMeta}>{copy.files(allProjectFiles(project, extra).length)}</span>
                  </button>
                ))}
              </section>
            ))
          )}
        </div>

        <footer className={styles.foot}>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            {copy.cancel}
          </Button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
