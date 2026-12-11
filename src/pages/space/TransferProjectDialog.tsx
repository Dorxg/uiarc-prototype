import { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Button } from "@/components/arc/button/button";
import styles from "./MoveFileDialog.module.css";

const COPY = {
  zh: {
    title: "移交项目",
    subject: (name: string) => `项目：${name}`,
    to: "移交给团队",
    hint: (to: string) =>
      `确认后，该项目将移入「${to}」的团队空间，由该团队管理并使用团队共享积分，不再出现在当前空间。`,
    cancel: "取消",
    confirm: "确认移交",
  },
  en: {
    title: "Transfer project",
    subject: (name: string) => `Project: ${name}`,
    to: "Transfer to team",
    hint: (to: string) =>
      `Once confirmed, this project moves into the “${to}” team space, is managed by that team and uses its shared credits. It will no longer appear in the current space.`,
    cancel: "Cancel",
    confirm: "Transfer",
  },
};

/** Final confirmation before a whole project changes hands. */
export function TransferProjectDialog({
  open,
  projectName,
  to,
  lang,
  onClose,
  onConfirm,
}: {
  open: boolean;
  projectName: string;
  to: string;
  lang: "zh" | "en";
  onClose: () => void;
  onConfirm: () => void;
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
      <div className={styles.dialog} role="alertdialog" aria-modal="true" aria-labelledby={titleId}>
        <header className={styles.head}>
          <h2 id={titleId} className={styles.title}>
            {copy.title}
          </h2>
          <p className={styles.subject}>{copy.subject(projectName)}</p>
        </header>

        <div className={styles.list}>
          <div className={styles.row} style={{ cursor: "default", background: "var(--surface-muted)" }}>
            <span className={styles.rowIcon} aria-hidden="true">
              <UseAnimIcon name="identity-users" size={16} hoverPlay={false} />
            </span>
            <span className={styles.rowName}>
              {copy.to} {to}
            </span>
          </div>
          <p className={styles.subject} style={{ whiteSpace: "normal", padding: "0 10px" }}>
            {copy.hint(to)}
          </p>
        </div>

        <footer className={styles.foot} style={{ gap: 8 }}>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            {copy.cancel}
          </Button>
          <Button type="button" size="sm" autoFocus onClick={onConfirm}>
            {copy.confirm}
          </Button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
