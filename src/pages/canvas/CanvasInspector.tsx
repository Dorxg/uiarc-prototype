import { Play, Trash2, X } from "lucide-react";
import { NODE_KIND_META, type CanvasNode } from "./canvasData";
import styles from "./CanvasPage.module.css";

interface CanvasInspectorProps {
  node: CanvasNode;
  copy: {
    inspectorTitle: string;
    fieldTitle: string;
    fieldModel: string;
    fieldRatio: string;
    fieldPrompt: string;
    runNode: string;
    running: string;
    deleteNode: string;
    close: string;
  };
  onChange: (patch: Partial<CanvasNode>) => void;
  onRun: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function CanvasInspector({
  node,
  copy,
  onChange,
  onRun,
  onDelete,
  onClose,
}: CanvasInspectorProps) {
  return (
    <aside className={styles.inspector} aria-label={copy.inspectorTitle}>
      <div className={styles.inspectorHead}>
        <h2 className={styles.inspectorTitle}>{copy.inspectorTitle}</h2>
        <button type="button" className={styles.dockBtn} aria-label={copy.close} onClick={onClose}>
          <X size={15} />
        </button>
      </div>

      <label className={styles.field}>
        <span className={styles.fieldLabel}>{copy.fieldTitle}</span>
        <input
          className={styles.input}
          value={node.title}
          onChange={(e) => onChange({ title: e.target.value })}
        />
      </label>

      <label className={styles.field}>
        <span className={styles.fieldLabel}>{copy.fieldModel}</span>
        <select
          className={styles.select}
          value={node.model}
          onChange={(e) => onChange({ model: e.target.value })}
        >
          {NODE_KIND_META[node.kind].models.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </label>

      {node.ratio ? (
        <div className={styles.field}>
          <span className={styles.fieldLabel}>{copy.fieldRatio}</span>
          <div className={styles.ratioRow}>
            {(["16:9", "9:16", "1:1"] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={styles.ratioBtn}
                data-active={node.ratio === r}
                onClick={() => onChange({ ratio: r })}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <label className={styles.field}>
        <span className={styles.fieldLabel}>{copy.fieldPrompt}</span>
        <textarea
          className={styles.textarea}
          value={node.prompt}
          onChange={(e) => onChange({ prompt: e.target.value })}
        />
      </label>

      <div className={styles.inspectorActions}>
        <button type="button" className={styles.runAllBtn} onClick={onRun}>
          <Play size={13} fill="currentColor" aria-hidden="true" />
          {node.status === "running" ? copy.running : copy.runNode}
        </button>
        <button
          type="button"
          className={styles.dangerBtn}
          title={copy.deleteNode}
          aria-label={copy.deleteNode}
          onClick={onDelete}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </aside>
  );
}
