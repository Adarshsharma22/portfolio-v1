import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

const baseFieldClasses =
  "w-full min-w-0 rounded-[0.75rem] border border-border-default bg-surface px-4 py-3 text-sm text-fg-primary placeholder:text-fg-muted transition-colors theme-transition focus:border-border-strong focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  endAdornment?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { className, label, error, helperText, endAdornment, id, ...props },
    ref
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    return (
      <div className="flex min-w-0 flex-col gap-1.5">
        {label && (
          <label
            htmlFor={fieldId}
            className="font-mono text-xs font-medium tracking-wide text-fg-secondary"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={fieldId}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${fieldId}-error`
                : helperText
                ? `${fieldId}-help`
                : undefined
            }
            className={cn(
              baseFieldClasses,
              Boolean(endAdornment) && "pr-11",
              error && "border-status-danger focus:border-status-danger",
              className
            )}
            {...props}
          />
          {endAdornment && (
            <div className="absolute inset-y-0 right-1.5 flex items-center">
              {endAdornment}
            </div>
          )}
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

Input.displayName = "Input";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, id, rows = 4, ...props }, ref) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={fieldId}
            className="font-mono text-xs font-medium tracking-wide text-fg-secondary"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${fieldId}-error` : helperText ? `${fieldId}-help` : undefined
          }
          className={cn(
            baseFieldClasses,
            "resize-y min-h-[110px]",
            error && "border-status-danger focus:border-status-danger",
            className
          )}
          {...props}
        />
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

Textarea.displayName = "Textarea";
