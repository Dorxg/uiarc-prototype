"use client";

import { type HTMLAttributes } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import BoringAvatar from "boring-avatars";
import { motionTokens } from "../lib/motion-tokens";
import styles from "./avatar.module.css";

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  name: string;
  /** Kept for API compatibility; identity marks always use boring-avatars. */
  src?: string;
  size?: "sm" | "md" | "lg" | "xl";
  status?: "online" | "offline";
  /** Override marble palette; defaults to the product marble set. */
  colors?: string[];
  variant?: "marble" | "beam" | "pixel" | "sunset" | "ring" | "bauhaus";
}

const SIZE_PX = { sm: 28, md: 36, lg: 48, xl: 88 } as const;

/** Product marble palette. */
export const AVATAR_COLORS = ["#ffffff", "#cbe86b", "#f2e9e1", "#1c140d", "#cbe86b"];

export function Avatar({
  name,
  src: _src,
  size = "md",
  status,
  colors = AVATAR_COLORS,
  variant = "marble",
  className,
  ...props
}: AvatarProps) {
  const reduceMotion = !!useReducedMotion();
  const px = SIZE_PX[size];
  return (
    <span
      {...props}
      className={[styles.avatar, styles[size], className].filter(Boolean).join(" ")}
      role="img"
      aria-label={`${name}${status ? `, ${status}` : ""}`}
    >
      <BoringAvatar
        name={name || "user"}
        size={px}
        variant={variant}
        colors={colors}
        square={false}
      />
      <AnimatePresence initial={false}>
        {status ? (
          <motion.i
            key={status}
            className={[styles.status, styles[status]].join(" ")}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              scale: 0.6,
              transition: { duration: reduceMotion ? 0 : motionTokens.duration.fast },
            }}
            transition={reduceMotion ? { duration: 0 } : motionTokens.spring.snappy}
          />
        ) : null}
      </AnimatePresence>
    </span>
  );
}
