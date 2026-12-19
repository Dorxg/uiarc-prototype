import { useState, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import styles from "./DockHelpMenu.module.css";

export interface DockHelpItem {
  label: string;
  icon: ReactNode;
  onSelect: () => void;
}

/** Help entries sit in the top bar itself so the old headset menu is no longer tucked away. */
export function DockHelpMenu({
  label,
  items,
  inlineItems,
  className,
  compact = true,
}: {
  label: string;
  items: DockHelpItem[];
  /** Buttons shown in the bar. Defaults to every item. */
  inlineItems?: DockHelpItem[];
  className?: string;
  /** When false, only the inline buttons render. */
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const barItems = inlineItems ?? items;
  return (
    <>
      <div className={styles.inline} role="group" aria-label={label}>
        {barItems.map((item) => (
          <button
            key={item.label}
            type="button"
            className={[styles.trigger, className].filter(Boolean).join(" ")}
            aria-label={item.label}
            title={item.label}
            onClick={item.onSelect}
          >
            <span className={styles.icon} aria-hidden="true">
              {item.icon}
            </span>
            <span className={styles.label}>{item.label}</span>
          </button>
        ))}
      </div>
      {compact ? <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <button type="button" className={[styles.trigger, styles.compact, className].filter(Boolean).join(" ")} aria-label={label} title={label} data-state={open ? "open" : "closed"}>
            <UseAnimIcon name="messaging-headset" size={18} aria-hidden="true" />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content className={styles.panel} side="bottom" align="end" sideOffset={8} collisionPadding={12}>
            <div role="menu" aria-label={label} className={styles.list}>
              {items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  className={styles.item}
                  onClick={() => {
                    setOpen(false);
                    item.onSelect();
                  }}
                >
                  <span className={styles.icon} aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              ))}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root> : null}
    </>
  );
}
