import { cn } from "@/lib/utils";

interface SectionLabelProps {
  label: string;
  className?: string;
}

export function SectionLabel({ label, className }: SectionLabelProps) {
  return (
    <p
      className={cn(
        "font-mono text-xs sm:text-[13px] tracking-[0.04em] text-fg-muted theme-transition",
        className
      )}
    >
      ... /{label} ...
    </p>
  );
}

interface SectionHeadingProps {
  title: string;
  align?: "left" | "right" | "center";
  className?: string;
}

export function SectionHeading({
  title,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <h2
      className={cn(
        "font-mono font-semibold tracking-[-0.03em] leading-[1.02] text-fg-primary theme-transition",
        "text-[2.25rem] sm:text-[3.25rem] lg:text-[4rem]",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className
      )}
    >
      {title}
    </h2>
  );
}
