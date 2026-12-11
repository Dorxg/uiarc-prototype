import { useState } from "react";
import { Button } from "@/components/arc/button/button";
import styles from "./TeamPage.module.css";
import { useTr } from "./teamI18n";

type Props = {
  onClose: () => void;
  onCreate: (name: string, intro: string) => void;
};

/** Create a team: name is required, intro is optional. Same dialog chrome as the team page. */
export function CreateTeamDialog({ onClose, onCreate }: Props) {
  const tr = useTr();
  const [name, setName] = useState("");
  const [intro, setIntro] = useState("");
  const [error, setError] = useState("");

  function submit() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError(tr("请填写团队名称"));
      return;
    }
    if (trimmed.length > 20) {
      setError(tr("团队名称不超过 20 个字"));
      return;
    }
    onCreate(trimmed, intro);
  }

  return (
    <div
      className={styles.dialogBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="create-team-title">
        <h2 id="create-team-title" className={styles.dialogTitle}>
          {tr("创建团队")}
        </h2>
        <p className={styles.dialogLead}>{tr("团队建好后，你就是创建者，可以邀请成员并把他们分配到项目。")}</p>
        <div className={styles.dialogField}>
          <label htmlFor="create-team-name">{tr("团队名称")}</label>
          <input
            id="create-team-name"
            type="text"
            value={name}
            maxLength={40}
            placeholder={tr("例如：夜航短剧工作室")}
            autoFocus
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") submit();
            }}
          />
          {error ? (
            <p role="alert" className={styles.dialogLead}>
              {error}
            </p>
          ) : null}
        </div>
        <div className={styles.dialogField}>
          <label htmlFor="create-team-intro">{tr("团队简介（选填）")}</label>
          <input
            id="create-team-intro"
            type="text"
            value={intro}
            maxLength={80}
            placeholder={tr("一句话说明团队在做什么")}
            onChange={(event) => setIntro(event.target.value)}
          />
        </div>
        <div className={styles.dialogActions}>
          <Button type="button" variant="secondary" size="md" onClick={onClose}>
            {tr("取消")}
          </Button>
          <Button type="button" variant="primary" size="md" onClick={submit}>
            {tr("创建团队")}
          </Button>
        </div>
      </div>
    </div>
  );
}
