import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type CardVariant = "default" | "inverted" | "accent" | "subtle";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  radius?: "card" | "feature";
}

const variantClasses: Record<CardVariant, string> = {
  default: "bg-surface border border-border-default text-fg-primary",
  inverted: "bg-accent border border-transparent text-accent-fg",
  accent:
    "accent-gradient-surface border border-border-subtle text-fg-primary",
  subtle: "bg-transparent border border-border-subtle text-fg-primary",
};

export function Card({
  className,
  variant = "default",
  radius = "card",
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "p-6 theme-transition",
        radius === "feature" ? "rounded-[1.5rem]" : "rounded-[1.25rem]",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
