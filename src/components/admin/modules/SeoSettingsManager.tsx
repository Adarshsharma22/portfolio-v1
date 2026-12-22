"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button, Card, Input, LoadingIndicator, Select, Textarea, useToast } from "@/components/ui";
import { adminFetch } from "../admin-api";
import { CloudinaryUploader } from "../CloudinaryUploader";
import { ToggleField } from "../ToggleField";

interface SeoPayload {
  titleTemplate: string;
  defaultTitle: string;
  metaDescription: string;
  keywordsText: string;
  canonicalUrl: string;
  ogImage: { url: string; publicId: string; alt: string; focalX: number; focalY: number };
  twitterCard: "summary" | "summary_large_image";
  allowIndexing: boolean;
}

const DEFAULT_SEO: SeoPayload = {
  titleTemplate: "%s | Adarsh Sharma",
  defaultTitle: "Adarsh Sharma — Full Stack Web Developer",
  metaDescription: "",
  keywordsText: "",
  canonicalUrl: "",
  ogImage: { url: "", publicId: "", alt: "", focalX: 50, focalY: 50 },
  twitterCard: "summary_large_image",
  allowIndexing: true,
};

export function SeoSettingsManager() {
  const { pushToast } = useToast();
  const [form, setForm] = useState<SeoPayload>(DEFAULT_SEO);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch<
      (Omit<SeoPayload, "keywordsText"> & { keywords?: string[] }) | null
    >("/api/admin/settings/seo").then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setForm({
          titleTemplate: res.data.titleTemplate || DEFAULT_SEO.titleTemplate,
          defaultTitle: res.data.defaultTitle || DEFAULT_SEO.defaultTitle,
          metaDescription: res.data.metaDescription || "",
          keywordsText: (res.data.keywords ?? []).join(", "),
          canonicalUrl: res.data.canonicalUrl || "",
          ogImage: { ...DEFAULT_SEO.ogImage, ...(res.data.ogImage ?? {}) },
          twitterCard: res.data.twitterCard || "summary_large_image",
          allowIndexing: res.data.allowIndexing ?? true,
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
    const payload = {
      titleTemplate: form.titleTemplate,
      defaultTitle: form.defaultTitle,
      metaDescription: form.metaDescription,
      keywords: form.keywordsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      canonicalUrl: form.canonicalUrl,
      ogImage: form.ogImage,
      twitterCard: form.twitterCard,
      allowIndexing: form.allowIndexing,
    };
    const res = await adminFetch("/api/admin/settings/seo", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (res.ok) pushToast("SEO settings saved", "success");
    else pushToast(res.error || "Save failed", "error");
  };

  if (loading) return <LoadingIndicator label="Loading SEO settings..." />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">... /SEO settings ...</p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            SEO Settings
          </h1>
        </div>
        <Button type="submit" loading={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>Save SEO</span>
        </Button>
      </div>

      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Default Title"
            value={form.defaultTitle}
            onChange={(e) => setForm({ ...form, defaultTitle: e.target.value })}
            required
          />
          <Input
            label="Title Template"
            value={form.titleTemplate}
            onChange={(e) =>
              setForm({ ...form, titleTemplate: e.target.value })
            }
            required
          />
        </div>

        <Textarea
          label="Meta Description"
          rows={3}
          maxLength={300}
          value={form.metaDescription}
          onChange={(e) =>
            setForm({ ...form, metaDescription: e.target.value })
          }
          helperText={`${form.metaDescription.length} / 300 characters`}
        />

        <Input
          label="Keywords (comma-separated)"
          value={form.keywordsText}
          onChange={(e) => setForm({ ...form, keywordsText: e.target.value })}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Canonical URL (optional)"
            placeholder="Leave empty until production domain is set"
            value={form.canonicalUrl}
            onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
          />
          <Select
            label="Twitter Card"
            value={form.twitterCard}
            onChange={(e) =>
              setForm({
                ...form,
                twitterCard: e.target.value as "summary" | "summary_large_image",
              })
            }
            options={[
              { value: "summary_large_image", label: "Summary Large Image" },
              { value: "summary", label: "Summary" },
            ]}
          />
        </div>

        <div className="space-y-2 rounded-xl border border-border-default bg-surface-elevated p-4">
          <p className="font-mono text-xs text-fg-secondary">
            Open Graph Image (1200×630 recommended)
          </p>
          {form.ogImage.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.ogImage.url}
              alt="OG preview"
              className="h-28 w-auto rounded-lg border border-border-default object-cover"
            />
          )}
          <CloudinaryUploader
            folder="og"
            label="Upload OG Image"
            onUploaded={(asset) =>
              setForm({
                ...form,
                ogImage: {
                  ...form.ogImage,
                  url: asset.secureUrl,
                  publicId: asset.publicId,
                },
              })
            }
          />
        </div>

        <ToggleField
          label="Allow Search Engine Indexing"
          checked={form.allowIndexing}
          onChange={(checked) => setForm({ ...form, allowIndexing: checked })}
        />
      </Card>
    </form>
  );
}
