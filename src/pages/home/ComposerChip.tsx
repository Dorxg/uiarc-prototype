import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Icon } from "@/components/Icon";
import styles from "./ComposerChip.module.css";

export function PaletteIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 1.8a6.2 6.2 0 1 0 0 12.4c.9 0 1.4-.6 1.4-1.2 0-.5-.3-.8-.3-1.3 0-.7.5-1.2 1.2-1.2h1.4a2.6 2.6 0 0 0 2.6-2.6C14.3 4.5 11.5 1.8 8 1.8Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="5" cy="7.2" r=".9" fill="currentColor" />
      <circle cx="7.6" cy="4.8" r=".9" fill="currentColor" />
      <circle cx="10.6" cy="5.6" r=".9" fill="currentColor" />
    </svg>
  );
}

export type ChipOption = { value: string; label: string; hint?: string };

/**
 * Pill that opens a glass listbox (replaces the native <select>, whose OS menu can't be styled).
 * An option with `value: ""` acts as the "unset" choice and keeps the pill in its muted state.
 */
export function Chip({
  label,
  value,
  onChange,
  options,
  icon,
  extra,
  empty,
  display,
  align = "start",
  chevron = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: ChipOption[];
  icon?: ReactNode;
  extra?: ReactNode;
  empty?: boolean;
  display?: string;
  align?: "start" | "end";
  chevron?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value) ?? options[0];

  const focusOption = (target: "first" | "last" | "next" | "prev" | "selected") => {
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);
    if (items.length === 0) return;
    const active = items.indexOf(document.activeElement as HTMLElement);
    const selectedIndex = items.findIndex((item) => item.dataset.selected === "true");
    const index =
      target === "first"
        ? 0
        : target === "last"
          ? items.length - 1
          : target === "next"
            ? Math.min(items.length - 1, active + 1)
            : target === "prev"
              ? Math.max(0, active - 1)
              : Math.max(0, selectedIndex);
    items[index]?.focus();
  };

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, Parameters<typeof focusOption>[0]> = {
      ArrowDown: "next",
      ArrowUp: "prev",
      Home: "first",
      End: "last",
    };
    const target = map[event.key];
    if (!target) return;
    event.preventDefault();
    focusOption(target);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={styles.chip}
          aria-label={label}
          aria-haspopup="listbox"
          title={label}
          data-empty={empty || undefined}
          data-open={open || undefined}
        >
          {icon ? <span className={styles.chipIcon}>{icon}</span> : null}
          <span className={styles.chipValue}>{display ?? selected?.label}</span>
          {extra ? <span className={styles.chipExtra}>{extra}</span> : null}
          {chevron ? (
            <span className={styles.chipChevron} aria-hidden="true">
              <Icon name="arrows-chevron-down" size={12} />
            </span>
          ) : null}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className={styles.menu}
          side="bottom"
          align={align}
          sideOffset={8}
          collisionPadding={12}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            focusOption("selected");
          }}
        >
          <div className={styles.menuLabel}>{label}</div>
          <div ref={listRef} role="listbox" aria-label={label} className={styles.menuList} onKeyDown={onListKeyDown}>
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value || "__none"}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  data-selected={isSelected}
                  className={styles.menuItem}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  <span className={styles.menuText}>{option.label}</span>
                  {option.hint ? <span className={styles.menuHint}>{option.hint}</span> : null}
                  <span className={styles.menuCheck} aria-hidden="true">
                    {isSelected ? <Icon name="indicators-check" size={14} /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
