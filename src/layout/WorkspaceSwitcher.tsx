import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Link } from "react-router-dom";
import { Icon } from "@/components/Icon";
import { useLocale } from "@/i18n/LocaleProvider";
import { PERSONAL, setActiveIdentity } from "@/pages/team/teamStore";
import { useWorkspace } from "@/pages/space/useWorkspace";
import styles from "./WorkspaceSwitcher.module.css";

const COPY = {
  zh: { projects: "项目", noProject: "选择项目", noProjects: "这个空间还没有项目", personal: "个人空间", personalHint: "仅自己可见", teamHint: "团队空间", label: "切换空间", create: "创建团队", aria: "切换个人 / 团队空间", projectAria: "选择项目" },
  en: { projects: "Project", noProject: "Choose project", noProjects: "No projects in this space yet", personal: "Personal", personalHint: "Only you", teamHint: "Team space", label: "Switch space", create: "Create a team", aria: "Switch personal / team space", projectAria: "Choose project" },
};

function PersonGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="5.4" r="2.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3 13.6c.7-2.3 2.6-3.5 5-3.5s4.3 1.2 5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function initialOf(name: string) {
  return Array.from(name.trim())[0]?.toUpperCase() ?? "?";
}

/**
 * Top-left workspace switcher: pick the personal space or one of your teams. It drives the same
 * identity store the space and team pages read, so switching here changes what they show.
 */
export function WorkspaceSwitcher({
  mode = "space",
  compact = false,
}: {
  /** "space": personal / team spaces (top bar). "project": projects of the current space (in the create panels). */
  mode?: "space" | "project";
  compact?: boolean;
} = {}) {
  const { locale } = useLocale();
  const copy = locale.startsWith("zh") ? COPY.zh : COPY.en;
  const workspace = useWorkspace();
  const identity = workspace.identity;
  const lang = locale.startsWith("zh") ? "zh" : "en";
  const [open, setOpen] = useState(false);

  const activeName = identity.activeTeam ? identity.activeTeam.name : copy.personal;
  const entries = [
    { id: PERSONAL, name: copy.personal, hint: copy.personalHint, personal: true },
    ...identity.teams.map((team) => ({ id: team.id, name: team.name, hint: copy.teamHint, personal: false })),
  ];

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={styles.trigger}
          aria-label={mode === "space" ? copy.aria : copy.projectAria}
          data-open={open || undefined}
          data-compact={compact || undefined}
        >
          {mode === "space" ? (
            <>
              <span className={styles.avatar} data-personal={!identity.activeTeam || undefined} aria-hidden="true">
                {identity.activeTeam ? initialOf(activeName) : <PersonGlyph />}
              </span>
              <span className={styles.name}>{activeName}</span>
            </>
          ) : (
            <>
              <span className={styles.folder} aria-hidden="true">
                <Icon name="documents-folder" size={14} />
              </span>
              <span className={styles.name}>
                {workspace.activeProject ? workspace.activeProject.name[lang] : copy.noProject}
              </span>
            </>
          )}
          <Icon name="arrows-chevron-down" size={12} aria-hidden="true" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className={styles.menu} side="bottom" align="start" sideOffset={8} collisionPadding={12}>
          {mode === "space" ? (
            <>
          <div className={styles.label}>{copy.label}</div>
          <div role="listbox" aria-label={copy.label} className={styles.list}>
            {entries.map((entry) => {
              const selected = entry.id === identity.active;
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={styles.item}
                  onClick={() => {
                    setActiveIdentity(entry.id);
                    setOpen(false);
                  }}
                >
                  <span className={styles.avatar} data-personal={entry.personal || undefined} aria-hidden="true">
                    {entry.personal ? <PersonGlyph /> : initialOf(entry.name)}
                  </span>
                  <span className={styles.itemText}>
                    <span className={styles.itemName}>{entry.name}</span>
                    <span className={styles.itemHint}>{entry.hint}</span>
                  </span>
                  <span className={styles.check} aria-hidden="true">
                    {selected ? <Icon name="indicators-check" size={14} /> : null}
                  </span>
                </button>
              );
            })}
          </div>
            </>
          ) : null}
          {mode === "project" ? (
            <>
          <div className={styles.label}>{copy.projects}</div>
          <div role="listbox" aria-label={copy.projects} className={styles.projectList}>
            {workspace.projects.map((project) => {
              const selected = workspace.activeProject?.id === project.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={styles.projectItem}
                  onClick={() => {
                    workspace.setActiveProject(project.id);
                    setOpen(false);
                  }}
                >
                  <Icon name="documents-folder" size={14} aria-hidden="true" />
                  <span className={styles.projectText}>{project.name[lang]}</span>
                  <span className={styles.check} aria-hidden="true">
                    {selected ? <Icon name="indicators-check" size={14} /> : null}
                  </span>
                </button>
              );
            })}
            {workspace.projects.length === 0 ? <div className={styles.empty}>{copy.noProjects}</div> : null}
          </div>
            </>
          ) : null}
          {mode === "space" ? (
          <Link className={styles.create} to="/team" onClick={() => setOpen(false)}>
            <span className={styles.plus} aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </span>
            {copy.create}
          </Link>
          ) : null}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
