import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OrbitalRings } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12 theme-transition">
      <div className="editorial-frame relative mx-auto max-w-xl p-10 text-center sm:p-14">
        <OrbitalRings />
        <p className="relative font-mono text-xs uppercase tracking-[0.16em] text-fg-muted">
          ... /404 ...
        </p>
        <h1 className="relative mt-4 font-mono text-4xl font-semibold tracking-[-0.03em] text-fg-primary sm:text-5xl">
          Page not found
        </h1>
        <p className="relative mt-4 text-sm leading-relaxed text-fg-secondary">
          The page or project you requested could not be found.
        </p>
        <Link
          href="/"
          className="relative mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}
