import { useState, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { UseAnimIcon } from "@/components/UseAnimIcon";
import styles from "./DockHelpMenu.module.css";

export interface DockHelpItem {
  label: string;
  icon: ReactNode;
  onSelect: () => void;
}

/** 帮助中心 button docked next to the bell; opens the same entries as the account menu's 帮助中心 group. */
export function DockHelpMenu({ label, items, className }: { label: string; items: DockHelpItem[]; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button type="button" className={[styles.trigger, className].filter(Boolean).join(" ")} aria-label={label} title={label} data-state={open ? "open" : "closed"}>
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
    </Popover.Root>
  );
}
