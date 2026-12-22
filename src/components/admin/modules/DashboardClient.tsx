"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileText,
  FolderGit2,
  MessageSquare,
  Palette,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Badge, Card, LoadingIndicator } from "@/components/ui";
import { adminFetch } from "../admin-api";

interface SummaryData {
  counts: {
    totalProjects: number;
    publishedProjects: number;
    skillCategories: number;
    experienceCount: number;
    educationCount: number;
    socialCount: number;
    unreadMessages: number;
    totalMessages: number;
  };
  activeTheme: string;
  activeResume: {
    label: string;
    versionTag: string;
    downloadCount: number;
  } | null;
  recentMessages: {
    id: string;
    name: string;
    email: string;
    subject: string;
    status: string;
    emailNotificationStatus: string;
    createdAt: string;
  }[];
  services: {
    database: string;
    cloudinaryConfigured: boolean;
    email: { provider: string; configured: boolean };
  };
}

export function DashboardClient() {
  const [data, setData] = useState<SummaryData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminFetch<SummaryData>("/api/admin/dashboard/summary").then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setData(res.data);
      } else {
        setError(res.error || "Unable to load dashboard summary.");
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingIndicator label="Loading dashboard metrics..." />;

  if (error || !data) {
    return (
      <Card variant="default" className="text-sm text-fg-secondary">
        <p className="font-mono text-fg-primary">Could not load dashboard</p>
        <p className="mt-1">{error}</p>
      </Card>
    );
  }

  const kpis = [
    {
      label: "Projects",
      value: `${data.counts.publishedProjects} / ${data.counts.totalProjects}`,
      sub: "Published / Total",
      href: "/admin/projects",
      icon: FolderGit2,
    },
    {
      label: "Skill Categories",
      value: data.counts.skillCategories,
      sub: "Managed groups",
      href: "/admin/skills",
      icon: Sparkles,
    },
    {
      label: "Unread Messages",
      value: data.counts.unreadMessages,
      sub: `${data.counts.totalMessages} total`,
      href: "/admin/messages",
      icon: MessageSquare,
    },
    {
      label: "Resume Downloads",
      value: data.activeResume?.downloadCount ?? 0,
      sub: data.activeResume?.versionTag ?? "No active PDF",
      href: "/admin/resume",
      icon: FileText,
    },
    {
      label: "Experience",
      value: data.counts.experienceCount,
      sub: `${data.counts.educationCount} education`,
      href: "/admin/experience",
      icon: Briefcase,
    },
    {
      label: "Default Theme",
      value: data.activeTheme,
      sub: "Public default",
      href: "/admin/settings/theme",
      icon: Palette,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs text-fg-muted">... /Dashboard ...</p>
        <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary sm:text-3xl">
          Portfolio Overview
        </h1>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="group rounded-[1.25rem] border border-border-default bg-surface p-5 transition-colors hover:border-border-strong theme-transition"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-fg-muted">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
              </div>
              <p className="mt-3 font-mono text-2xl font-semibold text-fg-primary">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-fg-secondary">{kpi.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Services Health + Recent Messages */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 space-y-4">
          <h2 className="font-mono text-sm font-semibold text-fg-primary">
            Service Integrations
          </h2>
          <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface-elevated px-4 py-3">
              <span className="font-mono text-fg-secondary">MongoDB</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-status-success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface-elevated px-4 py-3">
              <span className="font-mono text-fg-secondary">Cloudinary</span>
              {data.services.cloudinaryConfigured ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-status-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Configured
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-fg-muted">
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Not configured
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface-elevated px-4 py-3">
              <span className="min-w-0 truncate font-mono text-fg-secondary">
                Email ({data.services.email.provider})
              </span>
              {data.services.email.configured ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-status-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Ready
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-fg-muted">
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Disabled / incomplete
                </span>
              )}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-sm font-semibold text-fg-primary">
              Recent Messages
            </h2>
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1 font-mono text-xs text-fg-secondary hover:text-fg-primary"
            >
              <span>View inbox</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {data.recentMessages.length === 0 ? (
            <p className="rounded-xl border border-border-subtle bg-surface-elevated p-5 text-center text-xs text-fg-muted">
              No messages received yet.
            </p>
          ) : (
            <div className="divide-y divide-border-subtle">
              {data.recentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-fg-primary">
                      {msg.subject}
                    </p>
                    <p className="truncate text-xs text-fg-muted">
                      {msg.name} · {msg.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant={msg.status === "unread" ? "accent" : "default"}
                    >
                      {msg.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
