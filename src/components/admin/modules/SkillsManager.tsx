"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, Input, LoadingIndicator, Modal, Select, useToast } from "@/components/ui";
import { adminFetch } from "../admin-api";
import { ConfirmDeleteModal } from "../ConfirmDeleteModal";
import { ToggleField } from "../ToggleField";

interface SkillItem {
  _id: string;
  title: string;
  kind: "technical" | "soft";
  items: string[];
  isHighlighted: boolean;
  isVisible: boolean;
  displayOrder: number;
}

const BLANK = {
  title: "",
  kind: "technical" as "technical" | "soft",
  itemsText: "",
  isHighlighted: false,
  isVisible: true,
};

export function SkillsManager() {
  const { pushToast } = useToast();
  const [rows, setRows] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SkillItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<SkillItem[]>("/api/admin/skills");
    if (res.ok && res.data) setRows(res.data);
    else pushToast(res.error || "Failed to load skills", "error");
    setLoading(false);
  }, [pushToast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(BLANK);
    setEditorOpen(true);
  };

  const openEdit = (item: SkillItem) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      kind: item.kind,
      itemsText: item.items.join(", "),
      isHighlighted: item.isHighlighted,
      isVisible: item.isVisible,
    });
    setEditorOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      kind: form.kind,
      items: form.itemsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      isHighlighted: form.isHighlighted,
      isVisible: form.isVisible,
      displayOrder: editingId ? undefined : rows.length,
    };

    const res = editingId
      ? await adminFetch(`/api/admin/skills/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
      : await adminFetch("/api/admin/skills", {
          method: "POST",
          body: JSON.stringify(payload),
        });

    setSaving(false);
    if (res.ok) {
      pushToast(editingId ? "Category updated" : "Category created", "success");
      setEditorOpen(false);
      load();
    } else {
      pushToast(res.error || "Save failed", "error");
    }
  };

  const handleReorder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    setRows(next);
    const res = await adminFetch("/api/admin/skills/reorder", {
      method: "PATCH",
      body: JSON.stringify({ ids: next.map((r) => r._id) }),
    });
    if (!res.ok) {
      pushToast(res.error || "Reorder failed", "error");
      load();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminFetch(`/api/admin/skills/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleteTarget(null);
    if (res.ok) {
      pushToast("Skill category deleted", "success");
      load();
    } else {
      pushToast(res.error || "Delete failed", "error");
    }
  };

  if (loading) return <LoadingIndicator label="Loading skill categories..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">... /Skills ...</p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            Skills & Categories
          </h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Category</span>
        </Button>
      </div>

      {rows.length === 0 ? (
        <Card className="text-center text-sm text-fg-muted">
          No skill categories yet. Add your first category above.
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((item, idx) => (
            <Card
              key={item._id}
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-mono text-sm font-semibold text-fg-primary">
                    {item.title}
                  </h2>
                  <Badge>{item.kind}</Badge>
                  {item.isHighlighted && <Badge variant="accent">Core</Badge>}
                  {!item.isVisible && <Badge variant="warning">Hidden</Badge>}
                </div>
                <p className="mt-1.5 font-mono text-xs text-fg-secondary">
                  {item.items.join(" / ") || "No items yet"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={idx === 0}
                  aria-label="Move up"
                  onClick={() => handleReorder(idx, -1)}
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={idx === rows.length - 1}
                  aria-label="Move down"
                  onClick={() => handleReorder(idx, 1)}
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  aria-label={`Edit ${item.title}`}
                  onClick={() => openEdit(item)}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  aria-label={`Delete ${item.title}`}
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
        title={editingId ? "Edit Skill Category" : "New Skill Category"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Category Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <Select
            label="Type"
            value={form.kind}
            onChange={(e) =>
              setForm({
                ...form,
                kind: e.target.value as "technical" | "soft",
              })
            }
            options={[
              { value: "technical", label: "Technical Skills" },
              { value: "soft", label: "Soft Skills" },
            ]}
          />
          <Input
            label="Skills (comma-separated)"
            value={form.itemsText}
            onChange={(e) => setForm({ ...form, itemsText: e.target.value })}
            placeholder="React.js, Next.js, TypeScript"
          />
          <ToggleField
            label="Highlight as Core Card"
            description="Renders using the signature inverted bento card style."
            checked={form.isHighlighted}
            onChange={(checked) => setForm({ ...form, isHighlighted: checked })}
          />
          <ToggleField
            label="Visible on Public Portfolio"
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
        title="Delete Skill Category"
        description={`Delete "${deleteTarget?.title}"? This will update the public Skills section.`}
      />
    </div>
  );
}
