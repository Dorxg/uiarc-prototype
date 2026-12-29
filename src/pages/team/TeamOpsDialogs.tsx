import { useMemo, useState } from "react";
import { Button } from "@/components/arc/button/button";
import { fmt, TEAM, type CreditMode } from "./teamData";
import {
  createTeamProject,
  DEFAULT_QUOTA_OPTIONS,
  quotaUsedOf,
  saveQuotas,
  useTeamOps,
  type QuotaSetting,
} from "./teamOpsStore";
import { useTr } from "./teamI18n";
import { Select } from "@/components/arc/select/select";
import styles from "./TeamPage.module.css";

type Draft = { shared: boolean; value: string };

function parseQuota(value: string) {
  const text = value.trim().replace(/,/g, "");
  if (!/^\d+$/.test(text)) return null;
  return Number(text);
}

/** Edits the quota of every project at once, plus the default for new projects. */
export function QuotaDialog({ onClose, onSaved }: { onClose: () => void; onSaved: (message: string) => void }) {
  const tr = useTr();
  const ops = useTeamOps();
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(
      ops.projects.map((project) => [
        project.id,
        { shared: project.creditTotal === undefined, value: String(project.creditTotal ?? (typeof ops.defaultQuota === "number" ? ops.defaultQuota : 2000)) },
      ]),
    ),
  );
  const [defaultQuota, setDefaultQuota] = useState<string>(String(ops.defaultQuota));
  // A shared project keeps the number it had, so switching back does not lose it.
  const checks = useMemo(() => {
    return ops.projects.map((project) => {
      const draft = drafts[project.id];
      if (!draft || draft.shared) return { project, amount: 0, error: "" };
      const amount = parseQuota(draft.value);
      const used = quotaUsedOf(project);
      let error = "";
      if (amount === null || amount <= 0) error = tr("请输入大于 0 的整数");
      else if (amount < used) error = tr("不能低于已使用的 {0}", fmt(used));
      return { project, amount: amount ?? 0, error };
    });
  }, [drafts, ops.projects, tr]);

  const allocated = checks.reduce((sum, item) => sum + item.amount, 0);
  const overLimit = allocated > TEAM.remainingPoints;
  const invalid = checks.some((item) => item.error) || overLimit;

  function patch(id: string, next: Partial<Draft>) {
    setDrafts((map) => ({ ...map, [id]: { ...map[id], ...next } }));
  }

  function submit() {
    if (invalid) return;
    const quotas: Record<string, QuotaSetting> = {};
    for (const item of checks) {
      const draft = drafts[item.project.id];
      quotas[item.project.id] = draft.shared ? "shared" : item.amount;
    }
    saveQuotas(quotas, defaultQuota === "shared" ? "shared" : Number(defaultQuota));
    onSaved(tr("额度配置已保存"));
    onClose();
  }

  return (
    <div className={`${styles.dialog} ${styles.quotaDialog}`} role="dialog" aria-modal="true" aria-labelledby="team-quota-title">
      <h2 id="team-quota-title" className={styles.dialogTitle}>
        {tr("额度配置")}
      </h2>
      <p className={styles.dialogLead}>
        {tr("给每个项目加一道消费上限，避免某个项目把团队积分花光。额度不是把积分分出去，也不会冻结余额。")}
      </p>

      <div className={styles.quotaGuide} aria-hidden="true">
        <p>
          <b>{tr("独立额度")}</b>
          <span>{tr("该项目最多能花这么多；超出就不能再生成。")}</span>
        </p>
        <p>
          <b>{tr("团队共享积分")}</b>
          <span>{tr("不设项目上限，跟团队积分池一起花。")}</span>
        </p>
      </div>

      <ul className={styles.quotaRows}>
        {checks.map(({ project, amount, error }) => {
          const draft = drafts[project.id];
          const used = quotaUsedOf(project);
          const remain = !draft.shared && amount > 0 ? Math.max(0, amount - used) : null;
          return (
            <li key={project.id} className={styles.quotaRow}>
              <div className={styles.quotaRowName}>
                <b>{tr(project.name)}</b>
                <span>
                  {draft.shared
                    ? tr("不设上限 · 使用团队积分池")
                    : remain === null
                      ? used > 0
                        ? tr("本期已用 {0}", fmt(used))
                        : tr("本期暂无消耗")
                      : tr("已用 {0} · 上限内还可花 {1}", fmt(used), fmt(remain))}
                </span>
              </div>
              <Select
                className={styles.quotaMode}
                aria-label={tr("{0} 的积分模式", tr(project.name))}
                value={draft.shared ? "shared" : "quota"}
                onValueChange={(next) => patch(project.id, { shared: next === "shared" })}
                options={[
                  { value: "quota", label: tr("独立额度") },
                  { value: "shared", label: tr("团队共享积分") },
                ]}
              />
              <input
                className={styles.quotaInput}
                type="text"
                inputMode="numeric"
                aria-label={tr("{0} 的额度", tr(project.name))}
                aria-invalid={error ? true : undefined}
                disabled={draft.shared}
                value={draft.shared ? "" : draft.value}
                placeholder={draft.shared ? "—" : ""}
                onChange={(event) => patch(project.id, { value: event.target.value })}
              />
              {error ? <p className={styles.fieldError}>{error}</p> : null}
            </li>
          );
        })}
      </ul>

      <div className={styles.quotaSum} data-over={overLimit || undefined}>
        <div className={styles.quotaSumCopy}>
          <span>{tr("独立额度合计")}</span>
          <small>{tr("规划参考，不会从团队积分里划走")}</small>
        </div>
        <b>
          {fmt(allocated)}
          <span className={styles.quotaSumCap}> / {tr("团队可用 {0}", fmt(TEAM.remainingPoints))}</span>
        </b>
      </div>
      {overLimit ? <p className={styles.fieldError}>{tr("独立额度合计超过团队可用积分，请下调后再保存")}</p> : null}

      <div className={styles.dialogField}>
        <label htmlFor="team-quota-default">{tr("新项目默认额度")}</label>
        <Select
          id="team-quota-default"
          value={defaultQuota}
          onValueChange={(next) => setDefaultQuota(next)}
          options={[
            ...DEFAULT_QUOTA_OPTIONS.map((amount) => ({ value: String(amount), label: tr("{0} 积分", fmt(amount)) })),
            { value: "shared", label: tr("团队共享（不设独立额度）") },
          ]}
        />
      </div>

      <div className={styles.dialogActions}>
        <Button type="button" variant="secondary" size="md" onClick={onClose}>
          {tr("取消")}
        </Button>
        <Button type="button" variant="primary" size="md" disabled={invalid} onClick={submit}>
          {tr("保存")}
        </Button>
      </div>
    </div>
  );
}

/** Creates a team project that shows up in the list, the quota split and the project page. */
export function CreateProjectDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (message: string) => void;
}) {
  const tr = useTr();
  const ops = useTeamOps();
  const [name, setName] = useState("");
  const [mode, setMode] = useState<CreditMode>(ops.defaultQuota === "shared" ? "团队共享积分" : "独立额度");
  const [quota, setQuota] = useState(String(ops.defaultQuota === "shared" ? 2000 : ops.defaultQuota));
  const [touched, setTouched] = useState(false);

  const trimmed = name.trim();
  const amount = parseQuota(quota);
  const independent = mode === "独立额度";
  let nameError = "";
  if (!trimmed) nameError = tr("请填写项目名称");
  else if (trimmed.length > 30) nameError = tr("项目名称不超过 30 个字");
  else if (ops.projects.some((project) => project.name === trimmed)) nameError = tr("已有同名项目");
  let quotaError = "";
  if (independent) {
    if (amount === null || amount <= 0) quotaError = tr("请输入大于 0 的整数");
    else if (ops.allocatedQuota + amount > TEAM.remainingPoints) quotaError = tr("超出了团队剩余可用积分");
  }
  const invalid = Boolean(nameError || quotaError);

  function submit() {
    setTouched(true);
    if (invalid) return;
    createTeamProject({ name: trimmed, mode, quota: amount ?? 0 });
    onCreated(tr("已创建项目「{0}」", trimmed));
    onClose();
  }

  return (
    <form
      className={styles.dialog}
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-create-title"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <h2 id="team-create-title" className={styles.dialogTitle}>
        {tr("创建项目")}
      </h2>
      <p className={styles.dialogLead}>{tr("填写名称与积分模式即可开始协同。你会成为项目管理员。")}</p>
      <div className={styles.dialogField}>
        <label htmlFor="team-create-name">{tr("项目名称")}</label>
        <input
          id="team-create-name"
          type="text"
          autoFocus
          value={name}
          aria-invalid={touched && nameError ? true : undefined}
          placeholder={tr("例如：都市情感短剧 S2")}
          onChange={(event) => setName(event.target.value)}
        />
        {touched && nameError ? <p className={styles.fieldError}>{nameError}</p> : null}
      </div>
      <div className={styles.dialogField}>
        <label htmlFor="team-create-mode">{tr("积分模式")}</label>
        <Select
          id="team-create-mode"
          value={mode}
          onValueChange={(next) => setMode(next)}
          options={[
            { value: "独立额度", label: tr("独立额度") },
            { value: "团队共享积分", label: tr("团队共享积分") },
          ]}
        />
      </div>
      {independent ? (
        <div className={styles.dialogField}>
          <label htmlFor="team-create-quota">{tr("项目额度（积分）")}</label>
          <input
            id="team-create-quota"
            type="text"
            inputMode="numeric"
            value={quota}
            aria-invalid={touched && quotaError ? true : undefined}
            onChange={(event) => setQuota(event.target.value)}
          />
          {touched && quotaError ? (
            <p className={styles.fieldError}>{quotaError}</p>
          ) : (
            <p className={styles.roleHint}>
              {tr("团队剩余可用 {0} 积分，已划给项目 {1}", fmt(TEAM.remainingPoints), fmt(ops.allocatedQuota))}
            </p>
          )}
        </div>
      ) : (
        <p className={styles.roleHint}>{tr("直接使用团队剩余积分，不单设项目额度")}</p>
      )}
      <div className={styles.dialogActions}>
        <Button type="button" variant="secondary" size="md" onClick={onClose}>
          {tr("取消")}
        </Button>
        <Button type="submit" variant="primary" size="md">
          {tr("创建")}
        </Button>
      </div>
    </form>
  );
}
