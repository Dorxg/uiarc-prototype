"use client";

import type { ReactNode } from "react";
import { GlassTabs } from "@/components/liquid-glass";

export interface Segment {
  value: string;
  label?: ReactNode;
  /** Leading icon; use alone for icon-only segments. */
  icon?: ReactNode;
  /** Accessible name when `label` is an icon or other non-text node. */
  ariaLabel?: string;
  /** Optional content after the label, such as a badge. */
  accessory?: ReactNode;
}
export interface SegmentedControlProps {
  options: Segment[];
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
  /** Kept for API compatibility. Liquid Glass tabs have no hover prefetch hook. */
  onOptionIntent?: (value: string) => void;
  /** Stretch to the container's width and share it equally between the segments. */
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** Segmented control = Liquid Glass tabs: the selection travels as a glass lens. */
export default function SegmentedControl({
  options,
  value,
  onValueChange,
  label,
  fullWidth,
  size = "md",
  className,
}: SegmentedControlProps) {
  return (
    <GlassTabs<string>
      aria-label={label ?? "Options"}
      options={options.map(option => ({
        value: option.value,
        "aria-label": option.ariaLabel,
        icon: option.icon,
        label: option.accessory ? (
          <span className="inline-flex items-center gap-1.5">
            {option.label}
            {option.accessory}
          </span>
        ) : (
          option.label
        ),
      }))}
      value={value}
      onValueChange={onValueChange}
      size={size}
      highlightClassName="bg-[var(--surface)]"
      className={[fullWidth ? "flex w-full [&>*]:flex-1" : "", className ?? ""].filter(Boolean).join(" ")}
    />
  );
}
