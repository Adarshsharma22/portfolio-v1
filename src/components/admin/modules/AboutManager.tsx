"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Button, Card, Input, LoadingIndicator, Textarea, useToast } from "@/components/ui";
import { adminFetch } from "../admin-api";
import { ToggleField } from "../ToggleField";

interface AboutPayload {
  greeting: string;
  paragraphs: string[];
  highlights: { label: string; value: string }[];
  showPortrait: boolean;
}

export function AboutManager() {
  const { pushToast } = useToast();
  const [form, setForm] = useState<AboutPayload>({
    greeting: "",
    paragraphs: [""],
    highlights: [],
    showPortrait: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch<AboutPayload | null>("/api/admin/about").then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setForm({
          greeting: res.data.greeting ?? "",
          paragraphs: res.data.paragraphs?.length ? res.data.paragraphs : [""],
          highlights: res.data.highlights ?? [],
          showPortrait: res.data.showPortrait ?? true,
        });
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
    const cleaned = {
      ...form,
      paragraphs: form.paragraphs.map((p) => p.trim()).filter(Boolean),
      highlights: form.highlights.filter(
        (h) => h.label.trim() && h.value.trim()
      ),
    };
    const res = await adminFetch("/api/admin/about", {
      method: "PATCH",
      body: JSON.stringify(cleaned),
    });
    setSaving(false);
    if (res.ok) pushToast("About content saved", "success");
    else pushToast(res.error || "Failed to save", "error");
  };

  if (loading) return <LoadingIndicator label="Loading About section..." />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">... /About ...</p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            About Section
          </h1>
        </div>
        <Button type="submit" loading={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>Save About</span>
        </Button>
      </div>

      <Card className="space-y-5">
        <Input
          label="Greeting Headline"
          value={form.greeting}
          onChange={(e) => setForm({ ...form, greeting: e.target.value })}
          required
        />

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-fg-secondary">
              Bio Paragraphs
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setForm({ ...form, paragraphs: [...form.paragraphs, ""] })
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Paragraph</span>
            </Button>
          </div>
          {form.paragraphs.map((para, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <div className="flex-1">
                <Textarea
                  value={para}
                  rows={3}
                  onChange={(e) => {
                    const next = [...form.paragraphs];
                    next[idx] = e.target.value;
                    setForm({ ...form, paragraphs: next });
                  }}
                />
              </div>
              {form.paragraphs.length > 1 && (
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Remove paragraph"
                  onClick={() =>
                    setForm({
                      ...form,
                      paragraphs: form.paragraphs.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-fg-secondary">
              Highlight Fact Cards
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setForm({
                  ...form,
                  highlights: [...form.highlights, { label: "", value: "" }],
                })
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Fact</span>
            </Button>
          </div>
          {form.highlights.map((h, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-5">
                <Input
                  label="Label"
                  value={h.label}
                  onChange={(e) => {
                    const next = [...form.highlights];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setForm({ ...form, highlights: next });
                  }}
                />
              </div>
              <div className="sm:col-span-6">
                <Input
                  label="Value"
                  value={h.value}
                  onChange={(e) => {
                    const next = [...form.highlights];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setForm({ ...form, highlights: next });
                  }}
                />
              </div>
              <div className="sm:col-span-1">
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Remove fact"
                  onClick={() =>
                    setForm({
                      ...form,
                      highlights: form.highlights.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <ToggleField
          label="Show Portrait Photograph"
          description="Toggle portrait visibility in the About & Hero sections."
          checked={form.showPortrait}
          onChange={(checked) => setForm({ ...form, showPortrait: checked })}
        />
      </Card>
    </form>
  );
}
