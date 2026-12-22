"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { cn } from "@/lib/utils";

interface NavItem {
  id: string;
  label: string;
  href: string;
}

interface NavbarProps {
  firstName: string;
  lastName: string;
  items: readonly NavItem[];
  allowThemeSwitching?: boolean;
}

export function Navbar({
  firstName,
  lastName,
  items,
  allowThemeSwitching = true,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-colors duration-200 theme-transition",
        scrolled
          ? "border-b border-border-subtle backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
      style={
        scrolled ? { backgroundColor: "var(--bg-header-blur)" } : undefined
      }
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
        {/* Stacked Editorial Name */}
        <Link
          href="/#top"
          className="group shrink-0 leading-[1.1] rounded-md focus-visible:outline-2"
          aria-label={`${firstName} ${lastName} — Back to top`}
        >
          <span className="block font-sans text-sm font-medium text-fg-primary transition-opacity group-hover:opacity-80">
            {firstName}
          </span>
          <span className="block font-sans text-sm font-light text-fg-secondary transition-opacity group-hover:opacity-80">
            {lastName}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden lg:block">
          <ul className="flex items-center gap-6 xl:gap-7">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className={cn(
                      "relative py-1 text-xs font-medium tracking-wide transition-colors theme-transition",
                      isActive
                        ? "text-fg-primary"
                        : "text-fg-secondary hover:text-fg-primary"
                    )}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-dot"
                        className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent"
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {allowThemeSwitching && <ThemeSwitcher variant="editorial" />}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-default bg-surface text-fg-primary transition-colors hover:border-border-strong lg:hidden cursor-pointer"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border-subtle bg-surface lg:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-4 sm:px-8">
              {items.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center justify-between rounded-xl px-3 font-mono text-sm transition-colors",
                      isActive
                        ? "bg-surface-elevated text-fg-primary"
                        : "text-fg-secondary hover:bg-surface-subtle hover:text-fg-primary"
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                  </a>
                );
              })}

              {allowThemeSwitching && (
                <div className="mt-3 border-t border-border-subtle pt-4">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                    Theme
                  </p>
                  <ThemeSwitcher variant="segmented" />
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
