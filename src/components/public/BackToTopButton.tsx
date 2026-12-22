"use client";

import { ArrowUp } from "lucide-react";

export function BackToTopButton() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border-default bg-surface px-4 font-mono text-xs text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary cursor-pointer theme-transition"
    >
      <span>Back to top</span>
      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}
