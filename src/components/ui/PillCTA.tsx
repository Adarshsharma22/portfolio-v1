import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type ArrowDirection = "right" | "down" | "up-right";

interface PillCTAProps {
  label: string;
  href?: string;
  onClick?: () => void;
  size?: "md" | "hero";
  variant?: "solid" | "outline";
  arrow?: ArrowDirection;
  external?: boolean;
  className?: string;
  ariaLabel?: string;
}

const ARROW_ICON: Record<ArrowDirection, typeof ArrowRight> = {
  right: ArrowRight,
  down: ArrowDown,
  "up-right": ArrowUpRight,
};

export function PillCTA({
  label,
  href,
  onClick,
  size = "md",
  variant = "solid",
  arrow = "right",
  external = false,
  className,
  ariaLabel,
}: PillCTAProps) {
  const Icon = ARROW_ICON[arrow];

  const pillClasses = cn(
    "inline-flex items-center justify-center rounded-full italic font-medium transition-all duration-200 theme-transition whitespace-nowrap",
    size === "hero"
      ? "h-12 px-8 text-base sm:h-14 sm:px-12 sm:text-lg lg:h-16 lg:px-16"
      : "h-11 px-7 text-sm",
    variant === "solid"
      ? "bg-accent text-accent-fg group-hover:bg-accent-hover"
      : "border border-border-default bg-surface text-fg-primary group-hover:border-border-strong group-hover:bg-surface-elevated"
  );

  const circleClasses = cn(
    "inline-flex shrink-0 items-center justify-center rounded-full transition-all duration-200 theme-transition",
    size === "hero"
      ? "h-12 w-12 sm:h-14 sm:w-14 lg:h-16 lg:w-16"
      : "h-11 w-11",
    variant === "solid"
      ? "bg-accent text-accent-fg group-hover:bg-accent-hover"
      : "border border-border-default bg-surface text-fg-primary group-hover:border-border-strong group-hover:bg-surface-elevated"
  );

  const iconMotion =
    arrow === "right"
      ? "group-hover:translate-x-0.5"
      : arrow === "down"
      ? "group-hover:translate-y-0.5"
      : "group-hover:translate-x-0.5 group-hover:-translate-y-0.5";

  const inner = (
    <>
      <span className={pillClasses}>{label}</span>
      <span className={circleClasses} aria-hidden="true">
        <Icon
          className={cn(
            size === "hero" ? "h-5 w-5" : "h-4 w-4",
            "transition-transform duration-200",
            iconMotion
          )}
        />
      </span>
    </>
  );

  const wrapperClasses = cn(
    "group inline-flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-full",
    className
  );

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel ?? label}
          className={wrapperClasses}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link
        href={href}
        aria-label={ariaLabel ?? label}
        className={wrapperClasses}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      className={wrapperClasses}
    >
      {inner}
    </button>
  );
}
