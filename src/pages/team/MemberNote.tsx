import { useState, type KeyboardEvent } from "react";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { NOTE_MAX, setMemberNote, useMemberNotes } from "./memberNoteStore";
import styles from "./MemberNote.module.css";
import { useTr } from "./teamI18n";

type Props = {
  memberId: string;
  name: string;
  /** team admins and project admins; remarks are hidden from everyone else */
  canEdit: boolean;
};

export function MemberNote({ memberId, name, canEdit }: Props) {
  const tr = useTr();
  const note = useMemberNotes()[memberId] ?? "";
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  if (!canEdit) return null;

  function start() {
    setDraft(note);
    setEditing(true);
  }

  function save() {
    setMemberNote(memberId, draft);
    setEditing(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      save();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setEditing(false);
    }
  }

  if (editing) {
    return (
      <input
        className={styles.input}
        autoFocus
        value={draft}
        maxLength={NOTE_MAX}
        placeholder={tr("给 {0} 写备注，仅管理员可见", name)}
        aria-label={tr("{0} 的备注", name)}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={save}
      />
    );
  }

  return note ? (
    <button type="button" className={styles.note} title={tr("{0}（点击编辑，仅管理员可见）", tr(note))} onClick={start}>
      {tr(note)}
    </button>
  ) : (
    <button type="button" className={styles.add} onClick={start} aria-label={tr("给 {0} 添加备注", name)}>
      <UseAnimIcon name="indicators-plus" size={12} aria-hidden="true" />
      {tr("添加备注")}
    </button>
  );
}
