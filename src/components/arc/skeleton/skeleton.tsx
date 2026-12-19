import type { CSSProperties } from "react";
import styles from "./skeleton.module.css";

export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({ width, height, radius, className, style }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={className ? `${styles.skeleton} ${className}` : styles.skeleton}
      style={{
        width,
        height,
        borderRadius: radius,
        ...style,
      }}
    />
  );
}

export function PageSkeleton() {
  return (
    <div className={styles.overlay} role="status" aria-label="Loading">
      <div className={styles.inner}>
        <Skeleton className={styles.hero} />
        <div className={styles.headRow}>
          <Skeleton width={160} height={24} />
          <Skeleton width={120} height={24} />
        </div>
        <div className={styles.grid}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={styles.card}>
              <Skeleton className={styles.cardMedia} />
              <Skeleton width="72%" height={16} />
              <Skeleton width="48%" height={13} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
