import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type SectionSpacing = "compact" | "default" | "spacious";

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  spacing?: SectionSpacing;
  divider?: boolean;
}

const spacingClasses: Record<SectionSpacing, string> = {
  compact: "py-10 sm:py-12 lg:py-14",
  default: "py-14 sm:py-20 lg:py-24",
  spacious: "py-16 sm:py-24 lg:py-32",
};

export function Section({
  spacing = "default",
  divider = true,
  className,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        "relative z-10 w-full scroll-mt-20 px-5 sm:px-8 lg:px-12 theme-transition",
        divider && "border-t border-border-subtle",
        spacingClasses[spacing],
        className
      )}
      {...props}
    />
  );
}
