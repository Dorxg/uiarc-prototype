import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import styles from "./DialogHeader.module.css";

export type DialogHeaderProps = {
  /** Dialog heading text. */
  title: ReactNode;
  /** Optional id for aria-labelledby on the dialog panel. */
  titleId?: string;
  /** Optional secondary line under the title. */
  subtitle?: ReactNode;
  /** Optional element rendered before the title (e.g. badge or icon). */
  leading?: ReactNode;
  /** Optional extra actions rendered next to the close button. */
  actions?: ReactNode;
  /** Close handler; when provided, renders the standard circular close button. */
  onClose?: () => void;
  closeLabel?: string;
  /** Show bottom hair-line divider (default true). */
  divider?: boolean;
  /** Truncate long single-line titles such as file names. */
  truncate?: boolean;
  className?: string;
};

/** Shared dialog title bar used across modals so padding, type scale, and close button stay consistent. */
export function DialogHeader({
  title,
  titleId,
  subtitle,
  leading,
  actions,
  onClose,
  closeLabel = "关闭",
  divider = true,
  truncate = false,
  className,
}: DialogHeaderProps) {
  return (
    <header
      className={className ? `${styles.head} ${className}` : styles.head}
      data-divider={divider ? "true" : undefined}
    >
      <div className={styles.left}>
        {leading ? <div className={styles.leading}>{leading}</div> : null}
        <div className={styles.titles}>
          <h2 id={titleId} className={styles.title} data-truncate={truncate || undefined}>
            {title}
          </h2>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
        </div>
      </div>
      {actions || onClose ? (
        <div className={styles.right}>
          {actions}
          {onClose ? (
            <button type="button" className={styles.close} aria-label={closeLabel} onClick={onClose}>
              <Icon name="indicators-x" size={16} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
