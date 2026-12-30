import { cn } from "@/lib/utils";

interface PageLoaderProps {
  /** Short monospace breadcrumb label shown beneath the emblem */
  label?: string;
  /** Brand wordmark shown in the center */
  title?: string;
  /** Secondary subtle subtitle */
  subtitle?: string;
  /** Optional wrapper classes */
  className?: string;
}

/**
 * Theme-aware editorial loading screen.
 * Pure Server Component (zero JS needed to paint) so it appears immediately
 * at frame 0 across all four themes (black, white, signature, green).
 */
export function PageLoader({
  label = "Loading...",
  title = "Adarsh Sharma",
  subtitle = "Full Stack Developer",
  className,
}: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn(
        "relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-canvas px-6 text-fg-primary theme-transition",
        className
      )}
    >
      {/* Subtle ambient glow matching active theme */}
      <div
        aria-hidden="true"
        className="ambient-glow-backdrop pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 sm:h-[460px] sm:w-[460px]"
      />

      {/* Decorative orbital rings */}
      <div
        aria-hidden="true"
        className="orbital-ring pointer-events-none absolute top-1/2 left-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 sm:h-[360px] sm:w-[360px]"
      />
      <div
        aria-hidden="true"
        className="orbital-ring pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 opacity-50 sm:h-[520px] sm:w-[520px]"
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Emblem with rotating accent arc */}
        <div className="relative flex h-20 w-20 items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-border-default"
          />
          <div
            aria-hidden="true"
            className="loader-orbit-spin absolute inset-0 rounded-full border-2 border-transparent border-t-accent border-r-accent/40"
          />
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border-subtle bg-surface font-mono text-sm font-semibold tracking-[-0.04em] text-fg-primary">
            AS
          </div>
        </div>

        <p className="mt-6 font-mono text-sm font-semibold tracking-[-0.01em] text-fg-primary sm:text-base">
          {title}
        </p>
        <p className="mt-1 text-xs text-fg-muted">{subtitle}</p>

        {/* Sleek accent progress rail */}
        <div
          aria-hidden="true"
          className="relative mt-6 h-[2px] w-40 overflow-hidden rounded-full bg-border-default sm:w-48"
        >
          <div className="loader-progress-bar h-full w-2/5 rounded-full bg-accent" />
        </div>

        <p className="mt-3 font-mono text-[11px] tracking-[0.06em] text-fg-muted">
          ... /{label} ...
        </p>
      </div>
    </div>
  );
}
