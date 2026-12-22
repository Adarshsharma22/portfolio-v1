import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type SpinnerSize = "sm" | "md" | "lg";

export interface LoadingIndicatorProps {
  size?: SpinnerSize;
  label?: string;
  inline?: boolean;
  className?: string;
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-9 w-9",
};

export function LoadingIndicator({
  size = "md",
  label = "Loading...",
  inline = false,
  className,
}: LoadingIndicatorProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "items-center justify-center gap-2.5 text-fg-secondary theme-transition",
        inline ? "inline-flex" : "flex py-6",
        className
      )}
    >
      <Loader2
        className={cn("animate-spin text-accent", sizeClasses[size])}
        aria-hidden="true"
      />
      {label ? (
        <span className="font-mono text-xs tracking-wide">{label}</span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );
}

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-xl bg-surface-subtle theme-transition",
        className
      )}
    />
  );
}
