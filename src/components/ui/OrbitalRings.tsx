import { cn } from "@/lib/utils";

interface OrbitalRingsProps {
  className?: string;
}

/**
 * Ultra-subtle decorative circular strokes echoing the reference editorial canvas.
 */
export function OrbitalRings({ className }: OrbitalRingsProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div className="orbital-ring absolute -top-28 -right-28 h-[420px] w-[420px] sm:h-[520px] sm:w-[520px]" />
      <div className="orbital-ring absolute top-[38%] -left-40 h-[360px] w-[360px] sm:h-[460px] sm:w-[460px]" />
      <div className="orbital-ring absolute -bottom-40 right-[12%] h-[420px] w-[420px] sm:h-[560px] sm:w-[560px]" />
    </div>
  );
}
