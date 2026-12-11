import { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Button } from "@/components/arc/button/button";
import styles from "./MoveFileDialog.module.css";

const COPY = {
  zh: {
    title: "移交给…",
    subject: (what: string) => `移交：${what}`,
    hint: "移交后，对方会成为这些文件的负责人。",
    empty: "暂无可移交的成员",
    cancel: "取消",
  },
  en: {
    title: "Hand over to…",
    subject: (what: string) => `Handing over: ${what}`,
    hint: "The member you pick becomes the owner of these files.",
    empty: "No members to hand over to",
    cancel: "Cancel",
  },
};

/** Pick the member who takes over one or more files. */
export function HandOverDialog({
  open,
  subject,
  members,
  lang,
  onClose,
  onPick,
}: {
  open: boolean;
  /** What is handed over, already localised: a file name, or "3 files". */
  subject: string;
  members: string[];
  lang: "zh" | "en";
  onClose: () => void;
  onPick: (member: string) => void;
}) {
  const copy = COPY[lang];
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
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
            {copy.title}
          </h2>
          <p className={styles.subject}>{copy.subject(subject)}</p>
          <p className={styles.subject}>{copy.hint}</p>
        </header>

        <div className={styles.list}>
          {members.length === 0 ? (
            <p className={styles.empty}>{copy.empty}</p>
          ) : (
            members.map((member) => (
              <button key={member} type="button" className={styles.row} onClick={() => onPick(member)}>
                <span className={styles.rowIcon} aria-hidden="true">
                  <UseAnimIcon name="indicators-circle-user" size={16} hoverPlay={false} />
                </span>
                <span className={styles.rowName}>{member}</span>
              </button>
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
