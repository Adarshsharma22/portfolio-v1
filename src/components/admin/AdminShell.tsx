"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MessageSquare,
  Palette,
  Search,
  Settings,
  Sparkles,
  Target,
  User,
  UserCircle2,
  X,
} from "lucide-react";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { cn } from "@/lib/utils";

interface NavGroup {
  label: string;
  items: {
    href: string;
    label: string;
    icon: typeof LayoutDashboard;
    exact?: boolean;
  }[];
}

// All 14 approved CMS modules from Stage 1 Blueprint
const ADMIN_NAV_GROUPS: readonly NavGroup[] = [
  {
    label: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/profile", label: "Profile", icon: User },
      { href: "/admin/about", label: "About", icon: UserCircle2 },
      { href: "/admin/objective", label: "Objective", icon: Target },
      { href: "/admin/skills", label: "Skills", icon: Sparkles },
      { href: "/admin/projects", label: "Projects", icon: FolderGit2 },
      { href: "/admin/experience", label: "Experience", icon: Briefcase },
      { href: "/admin/education", label: "Education", icon: GraduationCap },
      { href: "/admin/resume", label: "Resume", icon: FileText },
    ],
  },
  {
    label: "Engagement",
    items: [
      { href: "/admin/messages", label: "Messages", icon: MessageSquare },
      { href: "/admin/social-links", label: "Social Links", icon: Link2 },
    ],
  },
  {
    label: "Configuration",
    items: [
      { href: "/admin/settings/website", label: "Website Settings", icon: Settings },
      { href: "/admin/settings/theme", label: "Theme Settings", icon: Palette },
      { href: "/admin/settings/seo", label: "SEO Settings", icon: Search },
    ],
  },
];

interface AdminShellProps {
  admin: { name: string; email: string };
  unreadMessages: number;
  children: ReactNode;
}

export function AdminShell({
  admin,
  unreadMessages,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  const renderNavLinks = (isCollapsed: boolean, onNavigate?: () => void) => (
    <div className="space-y-5">
      {ADMIN_NAV_GROUPS.map((group) => (
        <div key={group.label}>
          {!isCollapsed && (
            <p className="mb-1.5 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
              {group.label}
            </p>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const showBadge =
                item.href === "/admin/messages" && unreadMessages > 0;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    title={isCollapsed ? item.label : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors theme-transition",
                      isCollapsed && "justify-center px-2",
                      active
                        ? "bg-accent text-accent-fg"
                        : "text-fg-secondary hover:bg-surface-subtle hover:text-fg-primary"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {!isCollapsed && (
                      <span className="flex-1 truncate">{item.label}</span>
                    )}
                    {!isCollapsed && showBadge && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                          active
                            ? "bg-accent-fg/15 text-accent-fg"
                            : "bg-status-danger text-status-danger-fg"
                        )}
                      >
                        {unreadMessages}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-fg-primary theme-transition">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:sticky lg:top-0 lg:h-screen flex-col shrink-0 border-r border-border-subtle bg-surface transition-[width] duration-200 theme-transition",
          collapsed ? "w-[74px]" : "w-[260px]"
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border-subtle px-4">
          {!collapsed && (
            <Link
              href="/admin"
              className="font-mono text-sm font-semibold text-fg-primary truncate"
            >
              Portfolio CMS
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-default text-fg-secondary hover:border-border-strong hover:text-fg-primary cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav
          aria-label="Admin navigation"
          className="flex-1 overflow-y-auto px-3 py-5"
        >
          {renderNavLinks(collapsed)}
        </nav>

        <div className="shrink-0 border-t border-border-subtle p-3">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-fg-secondary transition-colors hover:bg-surface-subtle hover:text-fg-primary cursor-pointer",
              collapsed && "justify-center px-2"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>{signingOut ? "Signing out..." : "Sign out"}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-[272px] max-w-[85vw] flex-col border-r border-border-default bg-surface">
            <div className="flex h-16 items-center justify-between border-b border-border-subtle px-4">
              <span className="font-mono text-sm font-semibold text-fg-primary">
                Portfolio CMS
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-default text-fg-secondary hover:border-border-strong hover:text-fg-primary cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Admin mobile navigation" className="flex-1 overflow-y-auto px-3 py-5">
              {renderNavLinks(false, () => setMobileOpen(false))}
            </nav>
            <div className="shrink-0 border-t border-border-subtle p-3">
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-fg-secondary hover:bg-surface-subtle hover:text-fg-primary cursor-pointer disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{signingOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-border-subtle bg-page/90 px-4 backdrop-blur-md sm:gap-4 sm:px-6 lg:px-8 theme-transition">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-default bg-surface text-fg-primary lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-mono text-xs font-semibold text-fg-primary">
                {admin.name}
              </p>
              <p className="hidden truncate text-[11px] text-fg-muted sm:block">
                {admin.email}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-border-default bg-surface px-3.5 font-mono text-xs text-fg-secondary transition-colors hover:border-border-strong hover:text-fg-primary"
            >
              <span>View site</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
            <ThemeSwitcher variant="editorial" />
          </div>
        </header>

        <main className="min-w-0 flex-1 bg-page px-4 py-6 sm:px-6 sm:py-8 lg:px-8 theme-transition">
          <div className="mx-auto min-w-0 max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
