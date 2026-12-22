"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button, Card, Input, LoadingIndicator, Textarea, useToast } from "@/components/ui";
import { adminFetch } from "../admin-api";

export function ObjectiveManager() {
  const { pushToast } = useToast();
  const [objective, setObjective] = useState("");
  const [highlightsText, setHighlightsText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch<{ objective: string; objectiveHighlights: string[] }>(
      "/api/admin/objective"
    ).then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setObjective(res.data.objective ?? "");
        setHighlightsText((res.data.objectiveHighlights ?? []).join(", "));
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const objectiveHighlights = highlightsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await adminFetch("/api/admin/objective", {
      method: "PATCH",
      body: JSON.stringify({ objective, objectiveHighlights }),
    });
    setSaving(false);
    if (res.ok) pushToast("Career objective saved", "success");
    else pushToast(res.error || "Failed to save", "error");
  };

  if (loading) return <LoadingIndicator label="Loading career objective..." />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">... /Objective ...</p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            Career Objective
          </h1>
        </div>
        <Button type="submit" loading={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>Save Objective</span>
        </Button>
      </div>

      <Card className="space-y-5">
        <Textarea
          label="Objective Statement"
          rows={4}
          maxLength={400}
          value={objective}
          onChange={(e) => setObjective(e.target.value)}
          helperText={`${objective.length} / 400 characters`}
        />
        <Input
          label="Emphasized Phrases (comma-separated)"
          value={highlightsText}
          onChange={(e) => setHighlightsText(e.target.value)}
          placeholder="full-stack development projects, modern software engineering practices"
          helperText="Exact phrases matching this list render in italic emphasis on the public site."
        />
      </Card>

      {objective && (
        <Card variant="subtle" className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
            Live Preview
          </p>
          <blockquote className="text-base leading-relaxed text-fg-primary">
            &ldquo;{objective}&rdquo;
          </blockquote>
        </Card>
      )}
    </form>
  );
}
