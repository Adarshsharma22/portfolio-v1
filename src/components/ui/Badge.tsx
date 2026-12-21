import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "accent"
  | "secondary"
  | "success"
  | "warning"
  | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "border border-border-default bg-surface-elevated text-fg-secondary",
  accent: "border border-transparent bg-accent text-accent-fg",
  secondary:
    "border border-transparent bg-accent-secondary text-accent-secondary-fg",
  success: "border border-transparent bg-status-success/15 text-status-success",
  warning: "border border-transparent bg-status-warning/15 text-status-warning",
  danger:
    "border border-transparent bg-status-danger text-status-danger-fg",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium tracking-wide theme-transition",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
