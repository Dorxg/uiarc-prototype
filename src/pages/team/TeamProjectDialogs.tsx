import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { toast } from "@/components/arc/toast/toast";
import { DialogHeader } from "@/components/DialogHeader";
import { Button } from "@/components/arc/button/button";
import { creditLineText, projectManagers, type Project } from "./teamData";
import { updateTeamProject, useTeamOps } from "./teamOpsStore";
import { useTr } from "./teamI18n";
import styles from "./TeamPage.module.css";

function DialogShell({
  title,
  titleId,
  onClose,
  children,
}: {
  title: string;
  titleId: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const tr = useTr();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className={styles.dialogBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.projectDialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <DialogHeader title={title} titleId={titleId} onClose={onClose} closeLabel={tr("关闭")} />
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function RenameProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const tr = useTr();
  const ops = useTeamOps();
  const current = tr(project.name);
  const [name, setName] = useState(current);
  const [error, setError] = useState("");

  function submit() {
    const next = name.trim();
    if (next === current) return onClose();
    if (!next) return setError(tr("请填写项目名称"));
    if (next.length > 30) return setError(tr("项目名称不超过 30 个字"));
    if (ops.projects.some((item) => item.id !== project.id && (item.name === next || tr(item.name) === next))) {
      return setError(tr("已有同名项目"));
    }
    updateTeamProject(project.id, { name: next });
    toast.success(tr("已重命名为「{0}」", next));
    onClose();
  }

  return (
    <DialogShell title={tr("重命名")} titleId="team-rename-title" onClose={onClose}>
      <form
        className={styles.projectDialogBody}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div className={styles.dialogField}>
          <label htmlFor="team-rename-name">{tr("项目名称")}</label>
          <input
            id="team-rename-name"
            type="text"
            autoFocus
            value={name}
            aria-invalid={error ? true : undefined}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
          />
          {error ? <p className={styles.fieldError}>{error}</p> : null}
        </div>
        <div className={styles.dialogActions}>
          <Button type="button" variant="secondary" size="md" onClick={onClose}>
            {tr("取消")}
          </Button>
          <Button type="submit" variant="primary" size="md">
            {tr("保存")}
          </Button>
        </div>
      </form>
    </DialogShell>
  );
}

export function ProjectDetailsDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const tr = useTr();
  const rows = [
    [tr("项目名称"), tr(project.name)],
    [tr("项目 ID"), project.id],
    [tr("项目状态"), project.enabled ? tr("已启用") : tr("已关闭")],
    [tr("积分模式"), tr(project.creditMode)],
    [tr("积分额度"), creditLineText(project, tr)],
    [tr("参与成员"), tr("{0} 人", project.memberCount)],
    [tr("项目管理员"), projectManagers(project).map((name) => tr(name)).join(" / ")],
    [tr("创建时间"), project.createdAt],
  ];
  return (
    <DialogShell title={tr("详情")} titleId="team-details-title" onClose={onClose}>
      <dl className={`${styles.projectDialogBody} ${styles.projectDetails}`}>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </DialogShell>
  );
}

/** Shrinks a picked image so it fits the localStorage-backed prototype state. */
export async function coverDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 960 / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}
