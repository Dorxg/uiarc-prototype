"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { GlassButton, type GlassButtonSize } from "@/components/liquid-glass";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onDrag" | "onDragEnd" | "onDragStart" | "onAnimationStart"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

/** Every app button is Liquid Glass now. Primary is tinted with the foreground ink; the rest are clear glass. */
const materialFor: Record<ButtonVariant, { material: "clear" | "tinted"; className: string }> = {
  primary: { material: "tinted", className: "bg-[var(--foreground)] text-[var(--background)] border-transparent" },
  secondary: { material: "clear", className: "[--glass-tint:var(--background)] text-[var(--foreground)]" },
  ghost: { material: "clear", className: "[--glass-tint:var(--background)] text-[var(--text-secondary)] hover:text-[var(--foreground)]" },
  danger: { material: "clear", className: "[--glass-tint:var(--background)] text-[var(--danger)]" },
};

const sizeFor: Record<ButtonSize, GlassButtonSize> = { sm: "sm", md: "md", lg: "lg" };

// Typed loosely: GlassButton's props come from UI SDK; the app only uses the native button surface.
const Glass = GlassButton as unknown as React.ComponentType<Record<string, unknown> & { children?: ReactNode }>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", loading = false, disabled, children, onClick, ...props },
  ref,
) {
  const { material, className: tone } = materialFor[variant];
  return (
    <Glass
      ref={ref}
      material={material}
      size={sizeFor[size]}
      pull={false}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || props["aria-disabled"] || undefined}
      className={["relative", tone, loading ? "cursor-progress" : "", className].filter(Boolean).join(" ")}
      {...props}
      onClick={loading ? (event: { preventDefault: () => void }) => event.preventDefault() : onClick}
    >
      {loading ? (
        <span aria-hidden="true" className="absolute left-1/2 top-1/2 inline-block size-4 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-[1.5px] border-current border-r-transparent" />
      ) : null}
      <span className={["inline-flex items-center gap-1.5", loading ? "opacity-0" : ""].filter(Boolean).join(" ")}>{children}</span>
    </Glass>
  );
});

export interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const linkInk: Record<ButtonVariant, string> = {
  primary: "var(--background)",
  secondary: "var(--foreground)",
  ghost: "var(--text-secondary)",
  danger: "var(--danger)",
};

/** A router link that looks and behaves like `Button`. The ink is inline because the global `a` colour beats utility classes. */
export function ButtonLink({ variant = "primary", size = "md", className, style, children, ...props }: ButtonLinkProps) {
  const { material, className: tone } = materialFor[variant];
  return (
    <Glass asChild material={material} size={sizeFor[size]} pull={false}>
      <Link {...props} style={{ color: linkInk[variant], textDecoration: "none", ...style }} className={["relative", tone, className].filter(Boolean).join(" ")}>
        {children}
      </Link>
    </Glass>
  );
}

Button.displayName = "Button";

export default Button;
