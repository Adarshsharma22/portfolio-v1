"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Button, Card, Input, LoadingIndicator, Textarea, useToast } from "@/components/ui";
import { adminFetch } from "../admin-api";
import { ToggleField } from "../ToggleField";

interface WebsiteSettingsPayload {
  siteName: string;
  copyrightText: string;
  sectionVisibility: {
    hero: boolean;
    about: boolean;
    skills: boolean;
    projects: boolean;
    experience: boolean;
    education: boolean;
    resume: boolean;
    contact: boolean;
  };
  showFooterAdminLink: boolean;
  contactFormEnabled: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

const DEFAULT_SETTINGS: WebsiteSettingsPayload = {
  siteName: "Adarsh Sharma",
  copyrightText: "© 2026 Adarsh Sharma",
  sectionVisibility: {
    hero: true,
    about: true,
    skills: true,
    projects: true,
    experience: true,
    education: true,
    resume: true,
    contact: true,
  },
  showFooterAdminLink: false,
  contactFormEnabled: true,
  maintenanceMode: false,
  maintenanceMessage: "",
};

export function WebsiteSettingsManager() {
  const { pushToast } = useToast();
  const [form, setForm] = useState<WebsiteSettingsPayload>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch<WebsiteSettingsPayload | null>(
      "/api/admin/settings/website"
    ).then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setForm({
          ...DEFAULT_SETTINGS,
          ...res.data,
          sectionVisibility: {
            ...DEFAULT_SETTINGS.sectionVisibility,
            ...(res.data.sectionVisibility ?? {}),
          },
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
    const res = await adminFetch("/api/admin/settings/website", {
      method: "PATCH",
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) pushToast("Website settings saved", "success");
    else pushToast(res.error || "Save failed", "error");
  };

  if (loading) return <LoadingIndicator label="Loading website settings..." />;

  const sectionKeys = Object.keys(
    form.sectionVisibility
  ) as Array<keyof WebsiteSettingsPayload["sectionVisibility"]>;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">
            ... /Website settings ...
          </p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            Website Settings
          </h1>
        </div>
        <Button type="submit" loading={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>Save Settings</span>
        </Button>
      </div>

      <Card className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Site Name"
            value={form.siteName}
            onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            required
          />
          <Input
            label="Footer Copyright Text"
            value={form.copyrightText}
            onChange={(e) =>
              setForm({ ...form, copyrightText: e.target.value })
            }
          />
        </div>
        <ToggleField
          label="Enable Public Contact Form"
          description="Disable to temporarily pause submissions."
          checked={form.contactFormEnabled}
          onChange={(checked) =>
            setForm({ ...form, contactFormEnabled: checked })
          }
        />
        <ToggleField
          label="Maintenance Mode"
          checked={form.maintenanceMode}
          onChange={(checked) => setForm({ ...form, maintenanceMode: checked })}
        />
        {form.maintenanceMode && (
          <Textarea
            label="Maintenance Message"
            rows={2}
            value={form.maintenanceMessage}
            onChange={(e) =>
              setForm({ ...form, maintenanceMessage: e.target.value })
            }
          />
        )}
      </Card>

      <Card className="space-y-4">
        <h2 className="font-mono text-sm font-semibold text-fg-primary">
          Public Section Visibility
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {sectionKeys.map((key) => (
            <ToggleField
              key={key}
              label={key.charAt(0).toUpperCase() + key.slice(1)}
              checked={form.sectionVisibility[key]}
              onChange={(checked) =>
                setForm({
                  ...form,
                  sectionVisibility: {
                    ...form.sectionVisibility,
                    [key]: checked,
                  },
                })
              }
            />
          ))}
        </div>
      </Card>
    </form>
  );
}
