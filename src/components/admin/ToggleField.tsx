"use client";

import { cn } from "@/lib/utils";

interface ToggleFieldProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}

export function ToggleField({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}: ToggleFieldProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border-default bg-surface-elevated/60 px-4 py-3 theme-transition">
      <div className="min-w-0">
        <span className="block text-sm font-medium text-fg-primary">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-xs text-fg-muted">
            {description}
          </span>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
          checked
            ? "border-transparent bg-accent"
            : "border-border-default bg-surface-subtle"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 rounded-full transition-transform duration-200",
            checked
              ? "translate-x-6 bg-accent-fg"
              : "translate-x-1 bg-fg-muted"
          )}
        />
      </button>
    </div>
  );
}
