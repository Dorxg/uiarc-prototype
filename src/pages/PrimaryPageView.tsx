import { useEffect, useState, useSyncExternalStore } from "react";
import { Link, Navigate } from "react-router-dom";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  PRIMARY_PAGES,
  STATUS_LABEL,
  readStatuses,
  writeStatuses,
  type PageId,
  type PrimaryPage,
  type RefactorStatus,
} from "@/lib/pages";
import { PageIcon } from "@/layout/icons";
import styles from "./PrimaryPageView.module.css";

let cache = readStatuses();
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return cache;
}

function getServerSnapshot(): Record<PageId, RefactorStatus> {
  return Object.fromEntries(
    PRIMARY_PAGES.map((page) => [page.id, "pending" as RefactorStatus]),
  ) as Record<PageId, RefactorStatus>;
}

function setStatus(id: PageId, status: RefactorStatus) {
  cache = { ...cache, [id]: status };
  writeStatuses(cache);
  emit();
}

function toneFor(status: RefactorStatus): "neutral" | "info" | "warning" {
  if (status === "yes") return "info";
  if (status === "no") return "neutral";
  return "warning";
}

export function PrimaryPageView({ page }: { page: PrimaryPage }) {
  const { locale } = useLocale();
  const statuses = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [hydrated, setHydrated] = useState(false);
  const hideScript = page.id === "script" && !locale.startsWith("zh");

  useEffect(() => {
    cache = readStatuses();
    emit();
    setHydrated(true);
  }, []);

  const status = hydrated ? statuses[page.id] : "pending";

  if (hideScript) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className={styles.panel}>
      <EmptyState
        icon={<UseAnimIcon name="layouts-layers-2" size={24} hoverPlay aria-hidden="true" />}
        title={`${page.label} · 一级页占位`}
        description="当前只用 Arc 原生样式搭壳，内容还没迁。确认要不要用 Arc 重构这一页。"
        action={
          <div className={styles.actions}>
            <Button
              variant={status === "yes" ? "primary" : "secondary"}
              onClick={() => setStatus(page.id, "yes")}
            >
              要重构
            </Button>
            <Button
              variant={status === "no" ? "primary" : "secondary"}
              onClick={() => setStatus(page.id, "no")}
            >
              先不动
            </Button>
            <Button variant="ghost" onClick={() => setStatus(page.id, "pending")}>
              重置
            </Button>
          </div>
        }
      />

      <section className={styles.card} aria-labelledby="page-meta">
        <h2 id="page-meta" className={styles.boardTitle}>
          页面信息
        </h2>
        <dl className={styles.meta}>
          <div className={styles.metaRow}>
            <dt>主任务</dt>
            <dd>{page.job}</dd>
          </div>
          <div className={styles.metaRow}>
            <dt>主操作</dt>
            <dd>{page.primaryAction}</dd>
          </div>
          <div className={styles.metaRow}>
            <dt>重构状态</dt>
            <dd>
              <Badge tone={toneFor(status)}>{STATUS_LABEL[status]}</Badge>
            </dd>
          </div>
        </dl>
      </section>

      {page.id === "home" ? <StatusBoard statuses={statuses} hydrated={hydrated} /> : null}
    </div>
  );
}

function StatusBoard({
  statuses,
  hydrated,
}: {
  statuses: Record<PageId, RefactorStatus>;
  hydrated: boolean;
}) {
  return (
    <section className={styles.board} aria-labelledby="board-title">
      <h2 id="board-title" className={styles.boardTitle}>
        一级页确认看板
      </h2>
      <div className={styles.boardList}>
        {PRIMARY_PAGES.map((item) => {
          const status = hydrated ? statuses[item.id] : "pending";
          return (
            <Link key={item.id} to={item.path} className={styles.boardRow}>
              <span className={styles.boardName}>
                <PageIcon id={item.id} active={false} />
                <span>
                  {item.label}
                  <div className={styles.boardJob}>{item.job}</div>
                </span>
              </span>
              <Badge tone={toneFor(status)}>{STATUS_LABEL[status]}</Badge>
              <span className={styles.boardJob}>打开</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
