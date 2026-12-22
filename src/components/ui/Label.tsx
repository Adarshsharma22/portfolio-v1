import type { LabelHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export function Label({
  className,
  required = false,
  children,
  ...props
}: LabelProps) {
  return (
    <label
      className={cn(
        "font-mono text-xs font-medium tracking-wide text-fg-secondary theme-transition",
        className
      )}
      {...props}
    >
      {children}
      {required && (
        <span className="ml-1 text-status-danger" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
