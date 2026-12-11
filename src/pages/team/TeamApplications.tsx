import { useMemo, useState } from "react";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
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

type Props = {
  applications: Application[];
  onChange: (next: Application[]) => void;
  managedProjectCount?: number;
};

export function TeamApplications({
  applications,
  onChange,
  managedProjectCount = PROJECTS.length,
}: Props) {
  const tr = useTr();
  const [status, setStatus] = useState<"" | ApplicationStatus>("待审核");
  const [query, setQuery] = useState("");

  const pendingCount = applications.filter((item) => item.status === "待审核").length;

  const rows = useMemo(() => {
    const keyword = query.trim();
    return applications.filter((item) => {
      if (status && item.status !== status) return false;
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

  return (
    <section className={styles.listPanel} aria-label={tr("加入申请")}>
      <div className={styles.toolBar}>
        <div className={styles.filters}>
          <div className={styles.statusTabs} role="tablist" aria-label={tr("申请状态")}>
            {STATUS_FILTERS.map((item) => {
              const count =
                item.value === ""
                  ? applications.length
                  : applications.filter((row) => row.status === item.value).length;
              const active = status === item.value;
              return (
                <button
                  key={item.value || "all"}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={active ? styles.statusTabActive : styles.statusTab}
                  onClick={() => setStatus(item.value)}
                >
                  {tr(item.label)}
                  <em>{count}</em>
                </button>
              );
            })}
          </div>
          <input
            className={styles.search}
            type="search"
            placeholder={tr("搜索申请人 / 项目")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={tr("搜索申请人或项目")}
          />
        </div>
        <div className={styles.toolMetaRow}>
          <p className={styles.toolMeta}>
            {tr("仅展示申请加入")} <b>{managedProjectCount}</b> {tr("个所管项目的请求，通过后成员加入对应项目。")}
          </p>
          {pendingCount > 0 ? (
            <Badge tone="warning" size="sm" aria-label={tr("{0} 条待审核", pendingCount)}>
              {tr("{0} 条待审核", pendingCount)}
            </Badge>
          ) : null}
        </div>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title={tr("暂无加入申请")}
          description={tr("邀请伙伴，一起创作。分享邀请链接后，成员提交的申请将在此审核。")}
          icon={<UseAnimIcon name="identity-user-plus" size={28} hoverPlay aria-hidden="true" />}
          action={
            <Button type="button" variant="primary" size="md">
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
                      <td>{tr(item.roleHint)}</td>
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
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export { APPLICATIONS_SEED };
