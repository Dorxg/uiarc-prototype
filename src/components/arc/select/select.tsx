import { Select as SelectRoot, SelectContent, SelectItem, SelectItemIndicator, SelectList, SelectTrigger, SelectValue } from "@ui-sdk/react/select";
import { Icon } from "@/components/Icon";
import styles from "./select.module.css";

export type SelectOption<T extends string = string> = { value: T; label: string };

type SelectProps<T extends string> = {
  value: T;
  options: readonly SelectOption<T>[];
  onValueChange: (value: T) => void;
  /** Styles the trigger. */
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
};

/** Form select with the app's own option list; the OS menu of a native `<select>` can't be styled. */
export function Select<T extends string>({ value, options, onValueChange, className, ...trigger }: SelectProps<T>) {
  const selected = options.find((option) => option.value === value);
  return (
    <SelectRoot<string>
      value={value}
      onValueChange={(next) => {
        if (next !== null && next !== value) onValueChange(next as T);
      }}
    >
      <SelectTrigger {...trigger} className={className ? `${styles.trigger} ${className}` : styles.trigger}>
        <SelectValue className={styles.value}>{selected?.label ?? ""}</SelectValue>
        <Icon name="arrows-chevron-down" size={14} className={styles.chevron} aria-hidden="true" />
      </SelectTrigger>
      <SelectContent className={styles.popup} side="bottom" align="start" sideOffset={6} collisionPadding={12}>
        <SelectList className={styles.list}>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className={styles.option}>
              <span className={styles.optionLabel}>{option.label}</span>
              <SelectItemIndicator className={styles.check}>
                <Icon name="indicators-check" size={14} aria-hidden="true" />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectList>
      </SelectContent>
    </SelectRoot>
  );
}
