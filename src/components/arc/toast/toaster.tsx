import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { getToasts, subscribeToasts, toast, type ToastItem } from "./toast";
import styles from "./toast.module.css";

const GAP = 8;

function ToastCard({
  item,
  offset,
  paused,
  closeLabel,
  onHeight,
}: {
  item: ToastItem;
  offset: number;
  paused: boolean;
  closeLabel: string;
  onHeight: (id: number, height: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const remaining = useRef(item.duration);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(() => onHeight(item.id, node.offsetHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, [item.id, onHeight]);

  useEffect(() => {
    remaining.current = item.duration;
  }, [item.bump, item.duration]);

  useEffect(() => {
    if (paused || item.closing) return;
    const started = Date.now();
    const timer = window.setTimeout(() => toast.dismiss(item.id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(600, remaining.current - (Date.now() - started));
    };
  }, [paused, item.closing, item.id, item.bump, item.duration]);

  return (
    <div
      ref={ref}
      className={styles.toast}
      data-tone={item.tone}
      data-closing={item.closing || undefined}
      role={item.tone === "error" ? "alert" : "status"}
      style={{ "--toast-y": `${offset}px` } as CSSProperties}
    >
      {item.tone === "success" ? <CheckCircle2 className={styles.icon} size={16} aria-hidden="true" /> : null}
      {item.tone === "error" ? <AlertCircle className={styles.icon} size={16} aria-hidden="true" /> : null}
      <span className={styles.message}>{item.message}</span>
      {item.actions.length > 0 ? (
        <span className={styles.actions}>
          {item.actions.map((action) => (
            <button
              key={action.label}
              type="button"
              className={styles.action}
              onClick={() => {
                toast.dismiss(item.id);
                action.onClick();
              }}
            >
              {action.label}
            </button>
          ))}
          <button type="button" className={styles.close} aria-label={closeLabel} onClick={() => toast.dismiss(item.id)}>
            <X size={14} aria-hidden="true" />
          </button>
        </span>
      ) : null}
    </div>
  );
}

export function Toaster() {
  const items = useSyncExternalStore(subscribeToasts, getToasts);
  const { locale } = useLocale();
  const zh = locale.startsWith("zh");
  const [heights, setHeights] = useState<Record<number, number>>({});
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);

  const [onHeight] = useState(() => (id: number, height: number) => {
    setHeights((prev) => (prev[id] === height ? prev : { ...prev, [id]: height }));
  });

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // A removed toast fires no leave/blur event, which would keep the next one paused forever.
  const empty = items.length === 0;
  useEffect(() => {
    if (!empty) return;
    setHovered(false);
    setFocused(false);
    setHeights({});
  }, [empty]);

  let y = 0;
  return createPortal(
    <section
      className={styles.viewport}
      aria-label={zh ? "通知" : "Notifications"}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {items.map((item) => {
        const offset = y;
        if (!item.closing) y += (heights[item.id] ?? 42) + GAP;
        return (
          <ToastCard
            key={item.id}
            item={item}
            offset={offset}
            paused={hovered || focused || hidden}
            closeLabel={zh ? "关闭" : "Dismiss"}
            onHeight={onHeight}
          />
        );
      })}
    </section>,
    document.body,
  );
}
