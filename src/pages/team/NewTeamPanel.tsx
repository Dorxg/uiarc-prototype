import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import type { TeamEntry } from "./teamStore";
import styles from "./TeamPage.module.css";
import { useTr } from "./teamI18n";

/** Overview for a team created in the prototype: only the creator, no projects yet. */
export function NewTeamPanel({ team }: { team: TeamEntry }) {
  const tr = useTr();
  const navigate = useNavigate();
  const [tip, setTip] = useState("");

  function showTip(message: string) {
    setTip(message);
    window.setTimeout(() => setTip(""), 2400);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <div className={styles.titleRow}>
            <Avatar name={team.name} size="md" />
            <p className={styles.title}>{team.name}</p>
          </div>
          <div className={styles.metaRow}>
            <Badge tone="info" size="sm">
              {tr("团队版")}
            </Badge>
            <span className={styles.metaText}>{tr("团队创建者")}</span>
            <span className={styles.metaText}>{tr("成员 1 人")}</span>
            <span className={styles.metaText}>{tr("项目 0 个")}</span>
          </div>
          {team.intro ? <p className={styles.metaText}>{team.intro}</p> : null}
        </div>
        <div className={styles.headerActions}>
          <Button type="button" variant="secondary" size="md" onClick={() => showTip(tr("邀请链接已生成（原型）"))}>
            <UseAnimIcon name="indicators-plus" size={16} aria-hidden="true" />
            {tr("邀请成员")}
          </Button>
        </div>
      </header>

      {tip ? (
        <p className={styles.boardNote} role="status">
          {tip}
        </p>
      ) : null}

      <EmptyState
        title={tr("团队还没有项目")}
        description={tr("到空间里新建第一个项目，再把团队成员分配进去协作。")}
        icon={<UseAnimIcon name="documents-folder" size={28} aria-hidden="true" />}
        action={
          <Button type="button" variant="primary" size="md" onClick={() => navigate("/space")}>
            {tr("去空间新建项目")}
          </Button>
        }
      />
    </div>
  );
}
