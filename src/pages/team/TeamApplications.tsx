import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { Select } from "@/components/arc/select/select";
import {
  applicationTone,
  APPLICATIONS_SEED,
  PROJECTS,
  type Application,
  type ApplicationStatus,
} from "./teamData";
import styles from "./TeamPage.module.css";
import { useTr } from "./teamI18n";

const STATUS_FILTERS: { value: "" | ApplicationStatus; label: string }[] = [
  { value: "", label: "全部" },
  { value: "待审核", label: "待审核" },
  { value: "已通过", label: "已通过" },
  { value: "已拒绝", label: "已拒绝" },
];

const ROLE_HINT_OPTIONS = [
  "项目成员·编辑",
  "项目成员·查看",
  "项目管理员",
] as const;

type Props = {
  applications: Application[];
  onChange: (next: Application[]) => void;
  query: string;
  /** Where the filter goes: the page's tab row, beside the search. */
  toolbarSlot: HTMLElement | null;
  onInvite: () => void;
  managedProjectCount?: number;
};

export function TeamApplications({
  applications,
  onChange,
  query,
  toolbarSlot,
  onInvite,
  managedProjectCount = PROJECTS.length,
}: Props) {
  const tr = useTr();
  const [status, setStatus] = useState<"all" | ApplicationStatus>("待审核");

  const rows = useMemo(() => {
    const keyword = query.trim();
    return applications.filter((item) => {
      if (status !== "all" && item.status !== status) return false;
      if (
        keyword &&
        !item.name.includes(keyword) &&
        !item.target.includes(keyword) &&
        !item.note.includes(keyword)
      ) {
        return false;
      }
      return true;
    });
  }, [applications, query, status]);

  function handleApplication(id: string, next: "已通过" | "已拒绝") {
    onChange(applications.map((row) => (row.id === id ? { ...row, status: next } : row)));
  }

  function handleRoleChange(id: string, roleHint: string) {
    onChange(applications.map((row) => (row.id === id ? { ...row, roleHint } : row)));
  }

  return (
    <section className={styles.listPanel} aria-label={tr("加入申请")}>
      {toolbarSlot
        ? createPortal(
            <Select
              className={styles.select}
              aria-label={tr("申请状态")}
              value={status}
              onValueChange={(value) => setStatus(value as "all" | ApplicationStatus)}
              options={STATUS_FILTERS.map((item) => ({
                value: item.value || "all",
                label: `${tr(item.value ? item.label : "全部状态")} (${
                  item.value ? applications.filter((row) => row.status === item.value).length : applications.length
                })`,
              }))}
            />,
            toolbarSlot,
          )
        : null}

      {applications.length === 0 ? (
        <EmptyState
          title={tr("暂无加入申请")}
          description={tr("邀请伙伴，一起创作。分享邀请链接后，成员提交的申请将在此审核。")}
          icon={<UseAnimIcon name="identity-user-plus" size={28} hoverPlay aria-hidden="true" />}
          action={
            <Button type="button" variant="primary" size="md" onClick={onInvite}>
              <UseAnimIcon name="identity-user-plus" size={16} hoverPlay aria-hidden="true" />
              {tr("邀请成员")}
            </Button>
          }
        />
      ) : (
        <div className={styles.tableCard}>
          <div className={styles.tableScroll}>
            <table className={styles.appTable}>
              <thead>
                <tr>
                  <th>{tr("申请人")}</th>
                  <th>{tr("申请加入")}</th>
                  <th>{tr("申请备注")}</th>
                  <th>{tr("申请时间")}</th>
                  <th>{tr("状态")}</th>
                  <th>{tr("权限")}</th>
                  <th className={styles.isRight}>{tr("操作")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className={styles.emptyCell}>
                      {tr("没有符合筛选的申请")}
                    </td>
                  </tr>
                ) : (
                  rows.map((item) => (
                    <tr key={item.id} className={styles.appRow}>
                      <td className={styles.appCellName}>
                        <Avatar name={tr(item.name)} size="sm" />
                        <span className={styles.appNameStack}>
                          <b>{tr(item.name)}</b>
                          <span>{item.phone}</span>
                        </span>
                      </td>
                      <td>
                        <div className={styles.appTarget}>
                          <Badge tone="neutral" size="sm" outline>
                            {tr(item.type)}
                          </Badge>
                          <span>{tr(item.target)}</span>
                        </div>
                      </td>
                      <td className={styles.appRemark}>
                        <span className={styles.appRemarkText}>{tr(item.note)}</span>
                      </td>
                      <td className={styles.appTime}>{item.appliedAt}</td>
                      <td>
                        <Badge tone={applicationTone(item.status)} size="sm" outline>
                          {tr(item.status)}
                        </Badge>
                      </td>
                      <td>
                        {item.status === "待审核" ? (
                          <Select
                            className={`${styles.select} ${styles.roleSelect}`}
                            aria-label={tr("调整 {0} 权限", tr(item.name))}
                            value={item.roleHint}
                            onValueChange={(next) => handleRoleChange(item.id, next)}
                            options={ROLE_HINT_OPTIONS.map((role) => ({ value: role, label: tr(role) }))}
                          />
                        ) : (
                          tr(item.roleHint)
                        )}
                      </td>
                      <td className={styles.isRight}>
                        {item.status === "待审核" ? (
                          <span className={styles.appInlineActions}>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => handleApplication(item.id, "已拒绝")}
                            >
                              {tr("拒绝")}
                            </Button>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => handleApplication(item.id, "已通过")}
                            >
                              {tr("通过")}
                            </Button>
                          </span>
                        ) : (
                          <span className={styles.muted}>—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={7}>
                    <span className={styles.toolMeta}>
                      {tr("仅展示申请加入")} <b>{managedProjectCount}</b> {tr("个所管项目的请求，通过后成员加入对应项目。")}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export { APPLICATIONS_SEED };
