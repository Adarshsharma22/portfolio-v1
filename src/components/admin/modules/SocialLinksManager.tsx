"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, Input, LoadingIndicator, Modal, Select, useToast } from "@/components/ui";
import { adminFetch } from "../admin-api";
import { ConfirmDeleteModal } from "../ConfirmDeleteModal";
import { ToggleField } from "../ToggleField";

interface SocialItem {
  _id: string;
  platform: string;
  label: string;
  iconKey: string;
  url: string;
  showInHero: boolean;
  showInFooter: boolean;
  isVisible: boolean;
}

const BLANK = {
  platform: "",
  label: "",
  iconKey: "github",
  url: "",
  showInHero: true,
  showInFooter: true,
  isVisible: true,
};

export function SocialLinksManager() {
  const { pushToast } = useToast();
  const [rows, setRows] = useState<SocialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SocialItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<SocialItem[]>("/api/admin/social-links");
    if (res.ok && res.data) setRows(res.data);
    else pushToast(res.error || "Failed to load social links", "error");
    setLoading(false);
  }, [pushToast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, displayOrder: editingId ? undefined : rows.length };
    const res = editingId
      ? await adminFetch(`/api/admin/social-links/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
      : await adminFetch("/api/admin/social-links", {
          method: "POST",
          body: JSON.stringify(payload),
        });
    setSaving(false);
    if (res.ok) {
      pushToast(editingId ? "Link updated" : "Link added", "success");
      setEditorOpen(false);
      load();
    } else pushToast(res.error || "Save failed", "error");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminFetch(`/api/admin/social-links/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleteTarget(null);
    if (res.ok) {
      pushToast("Social link deleted", "success");
      load();
    } else pushToast(res.error || "Delete failed", "error");
  };

  if (loading) return <LoadingIndicator label="Loading social links..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">... /Social links ...</p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            Social Links
          </h1>
        </div>
        <Button
          onClick={() => {
            setEditingId(null);
            setForm(BLANK);
            setEditorOpen(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Link</span>
        </Button>
      </div>

      {rows.length === 0 ? (
        <Card className="text-center text-sm text-fg-muted">
          No social links configured.
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((item) => (
            <Card
              key={item._id}
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-fg-primary">
                    {item.platform}
                  </span>
                  {!item.url && (
                    <Badge variant="warning">URL empty (hidden publicly)</Badge>
                  )}
                  {!item.isVisible && <Badge>Hidden</Badge>}
                </div>
                <p className="mt-1 truncate font-mono text-xs text-fg-muted">
                  {item.url || "No URL added yet"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  aria-label={`Edit ${item.platform}`}
                  onClick={() => {
                    setEditingId(item._id);
                    setForm({
                      platform: item.platform,
                      label: item.label,
                      iconKey: item.iconKey,
                      url: item.url,
                      showInHero: item.showInHero,
                      showInFooter: item.showInFooter,
                      isVisible: item.isVisible,
                    });
                    setEditorOpen(true);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  aria-label={`Delete ${item.platform}`}
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? "Edit Social Link" : "New Social Link"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Platform"
              value={form.platform}
              onChange={(e) => setForm({ ...form, platform: e.target.value })}
              required
            />
            <Input
              label="Display Label"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              required
            />
          </div>
          <Select
            label="Icon"
            value={form.iconKey}
            onChange={(e) => setForm({ ...form, iconKey: e.target.value })}
            options={[
              { value: "github", label: "GitHub / Code" },
              { value: "linkedin", label: "LinkedIn / Briefcase" },
              { value: "globe", label: "Portfolio / Globe" },
              { value: "mail", label: "Email" },
              { value: "terminal", label: "Terminal" },
              { value: "link", label: "Generic Link" },
            ]}
          />
          <Input
            label="URL (leave empty to hide publicly)"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="https://..."
          />
          <ToggleField
            label="Show in Hero"
            checked={form.showInHero}
            onChange={(checked) => setForm({ ...form, showInHero: checked })}
          />
          <ToggleField
            label="Show in Footer"
            checked={form.showInFooter}
            onChange={(checked) => setForm({ ...form, showInFooter: checked })}
          />
          <ToggleField
            label="Enabled"
            checked={form.isVisible}
            onChange={(checked) => setForm({ ...form, isVisible: checked })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Social Link"
        description={`Delete "${deleteTarget?.platform}"?`}
      />
    </div>
  );
}
