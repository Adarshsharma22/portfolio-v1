import { forwardRef, useId, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "./Label";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: readonly SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    { className, label, error, helperText, options, id, required, ...props },
    ref
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <Label htmlFor={fieldId} required={required}>
            {label}
          </Label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={fieldId}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${fieldId}-error`
                : helperText
                ? `${fieldId}-help`
                : undefined
            }
            className={cn(
              "w-full appearance-none rounded-[0.75rem] border border-border-default bg-surface px-4 py-3 pr-10 text-sm text-fg-primary transition-colors theme-transition",
              "focus:border-border-strong focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
              error && "border-status-danger focus:border-status-danger",
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                disabled={opt.disabled}
                className="bg-surface text-fg-primary"
              >
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-fg-muted"
            aria-hidden="true"
          />
        </div>
        {error ? (
          <span
            id={`${fieldId}-error`}
            role="alert"
            className="inline-flex items-center gap-1.5 text-xs text-fg-primary"
          >
            <span
              className="h-2 w-2 rounded-full bg-status-danger shrink-0"
              aria-hidden="true"
            />
            {error}
          </span>
        ) : helperText ? (
          <span id={`${fieldId}-help`} className="text-xs text-fg-muted">
            {helperText}
          </span>
        ) : null}
      </div>
    );
  }
);

Select.displayName = "Select";
