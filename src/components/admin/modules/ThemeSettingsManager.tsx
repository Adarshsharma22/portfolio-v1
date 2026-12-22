"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Badge, Button, Card, LoadingIndicator, Select, useToast } from "@/components/ui";
import { useTheme } from "@/components/theme/ThemeProvider";
import { THEME_OPTIONS, type ThemeName } from "@/types/theme";
import { adminFetch } from "../admin-api";
import { ToggleField } from "../ToggleField";

interface ThemeSettingsPayload {
  defaultTheme: ThemeName;
  enabledThemes: ThemeName[];
  allowUserSwitching: boolean;
}

export function ThemeSettingsManager() {
  const { pushToast } = useToast();
  const { setTheme } = useTheme();
  const [form, setForm] = useState<ThemeSettingsPayload>({
    defaultTheme: "black",
    enabledThemes: ["black", "white", "signature", "green"],
    allowUserSwitching: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch<ThemeSettingsPayload | null>("/api/admin/settings/theme").then(
      (res) => {
        if (!active) return;
        if (res.ok && res.data) setForm(res.data);
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const toggleEnabled = (id: ThemeName, enabled: boolean) => {
    const next = enabled
      ? Array.from(new Set([...form.enabledThemes, id]))
      : form.enabledThemes.filter((t) => t !== id);
    if (next.length === 0) {
      pushToast("At least one theme must stay enabled.", "error");
      return;
    }
    const nextDefault = next.includes(form.defaultTheme)
      ? form.defaultTheme
      : next[0];
    setForm({ ...form, enabledThemes: next, defaultTheme: nextDefault });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await adminFetch("/api/admin/settings/theme", {
      method: "PATCH",
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) pushToast("Theme settings saved", "success");
    else pushToast(res.error || "Save failed", "error");
  };

  if (loading) return <LoadingIndicator label="Loading theme settings..." />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">
            ... /Theme settings ...
          </p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            Theme Settings
          </h1>
        </div>
        <Button type="submit" loading={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>Save Theme Settings</span>
        </Button>
      </div>

      <Card className="space-y-5">
        <Select
          label="Site-Wide Default Theme"
          value={form.defaultTheme}
          onChange={(e) =>
            setForm({ ...form, defaultTheme: e.target.value as ThemeName })
          }
          options={THEME_OPTIONS.filter((o) =>
            form.enabledThemes.includes(o.id)
          ).map((o) => ({ value: o.id, label: `${o.label} (${o.id})` }))}
          helperText="Shown to first-time visitors without a saved preference."
        />

        <ToggleField
          label="Allow Visitors to Switch Themes"
          description="Show or hide the public theme switcher."
          checked={form.allowUserSwitching}
          onChange={(checked) =>
            setForm({ ...form, allowUserSwitching: checked })
          }
        />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {THEME_OPTIONS.map((option) => {
            const enabled = form.enabledThemes.includes(option.id);
            return (
              <div
                key={option.id}
                className="flex flex-col gap-3 rounded-2xl border border-border-default bg-surface-elevated p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-fg-primary">
                    {option.label}
                  </span>
                  {form.defaultTheme === option.id && (
                    <Badge variant="accent">Default</Badge>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {option.swatches.map((hex) => (
                    <div
                      key={hex}
                      className="h-8 rounded-lg border border-black/15"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setTheme(option.id)}
                  >
                    Preview Live
                  </Button>
                  <button
                    type="button"
                    onClick={() => toggleEnabled(option.id, !enabled)}
                    className="font-mono text-xs text-fg-secondary hover:text-fg-primary cursor-pointer"
                  >
                    {enabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </form>
  );
}
