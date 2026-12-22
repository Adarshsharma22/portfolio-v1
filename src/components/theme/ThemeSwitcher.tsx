"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Leaf, Moon, Palette, Sun } from "lucide-react";
import { THEME_OPTIONS, type ThemeName } from "@/types/theme";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

interface ThemeSwitcherProps {
  /**
   * "editorial" — compact pill dropdown echoing the reference top-right slot
   * "segmented" — inline 3-option pill bar (ideal for mobile drawer & admin previews)
   */
  variant?: "editorial" | "segmented";
  className?: string;
}

const THEME_ICONS: Record<ThemeName, typeof Palette> = {
  black: Moon,
  white: Sun,
  signature: Palette,
  green: Leaf,
};

export function ThemeSwitcher({
  variant = "editorial",
  className,
}: ThemeSwitcherProps) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        const buttons = itemRefs.current.filter(
          (el): el is HTMLButtonElement => Boolean(el)
        );
        if (buttons.length === 0) return;
        event.preventDefault();
        const activeIdx = buttons.indexOf(
          document.activeElement as HTMLButtonElement
        );
        const nextIdx =
          event.key === "ArrowDown"
            ? (activeIdx + 1) % buttons.length
            : (activeIdx - 1 + buttons.length) % buttons.length;
        buttons[nextIdx]?.focus();
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (variant === "segmented") {
    return (
      <div
        role="radiogroup"
        aria-label="Theme selection"
        className={cn(
          "inline-flex flex-wrap items-center gap-1 rounded-full border border-border-default bg-surface p-1 theme-transition",
          className
        )}
      >
        {THEME_OPTIONS.map((option) => {
          const Icon = THEME_ICONS[option.id];
          const active = theme === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(option.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer",
                active
                  ? "bg-accent text-accent-fg"
                  : "text-fg-secondary hover:text-fg-primary"
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{option.shortLabel}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const currentMeta =
    THEME_OPTIONS.find((item) => item.id === theme) ?? THEME_OPTIONS[0];
  const CurrentIcon = THEME_ICONS[currentMeta.id];

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Switch theme (current: ${currentMeta.label})`}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-border-default bg-surface/90 px-3.5 py-2 font-mono text-xs font-medium text-fg-primary transition-colors cursor-pointer",
          "hover:border-border-strong theme-transition"
        )}
      >
        <CurrentIcon className="h-3.5 w-3.5 text-fg-primary" aria-hidden="true" />
        <span>{currentMeta.shortLabel}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-fg-muted transition-transform duration-200",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Available themes"
          className="absolute right-0 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-border-default bg-surface p-2 z-[60] theme-transition"
          style={{ boxShadow: "var(--shadow-elevated)" }}
        >
          <p className="px-2.5 pt-1 pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
            Select Theme
          </p>
          <div className="flex flex-col gap-1">
            {THEME_OPTIONS.map((option, index) => {
              const Icon = THEME_ICONS[option.id];
              const active = theme === option.id;
              return (
                <button
                  key={option.id}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setTheme(option.id);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer",
                    active
                      ? "bg-surface-elevated text-fg-primary"
                      : "text-fg-secondary hover:bg-surface-subtle hover:text-fg-primary"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border-default",
                        active && "bg-accent text-accent-fg border-transparent"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div className="leading-tight min-w-0">
                      <span className="flex items-center gap-1.5 font-mono text-xs font-medium text-fg-primary">
                        <span className="truncate">{option.label}</span>
                        {option.id === "black" && (
                          <span className="text-[10px] text-fg-muted">
                            (Default)
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-[11px] text-fg-muted">
                        {option.description}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="flex -space-x-1" aria-hidden="true">
                      {option.swatches.slice(0, 3).map((hex) => (
                        <span
                          key={hex}
                          className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                    {active && (
                      <Check
                        className="h-3.5 w-3.5 text-fg-primary"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
