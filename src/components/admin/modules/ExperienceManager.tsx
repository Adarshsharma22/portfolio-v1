"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, Input, LoadingIndicator, Modal, Textarea, useToast } from "@/components/ui";
import { adminFetch } from "../admin-api";
import { ConfirmDeleteModal } from "../ConfirmDeleteModal";
import { ToggleField } from "../ToggleField";

interface ExperienceItem {
  _id: string;
  company: string;
  role: string;
  stackFocus: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  bullets: string[];
  isVisible: boolean;
}

const BLANK = {
  company: "",
  role: "",
  stackFocus: "",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  bulletsText: "",
  isVisible: true,
};

function toDateInput(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 10);
}

export function ExperienceManager() {
  const { pushToast } = useToast();
  const [rows, setRows] = useState<ExperienceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<ExperienceItem[]>("/api/admin/experience");
    if (res.ok && res.data) setRows(res.data);
    else pushToast(res.error || "Failed to load experience", "error");
    setLoading(false);
  }, [pushToast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const openEdit = (item: ExperienceItem) => {
    setEditingId(item._id);
    setForm({
      company: item.company,
      role: item.role,
      stackFocus: item.stackFocus,
      location: item.location,
      startDate: toDateInput(item.startDate),
      endDate: toDateInput(item.endDate),
      isCurrent: item.isCurrent,
      bulletsText: item.bullets.join("\n"),
      isVisible: item.isVisible,
    });
    setEditorOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      company: form.company,
      role: form.role,
      stackFocus: form.stackFocus,
      location: form.location,
      startDate: form.startDate,
      endDate: form.isCurrent || !form.endDate ? null : form.endDate,
      isCurrent: form.isCurrent,
      bullets: form.bulletsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      isVisible: form.isVisible,
      displayOrder: editingId ? undefined : rows.length,
    };
    const res = editingId
      ? await adminFetch(`/api/admin/experience/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
      : await adminFetch("/api/admin/experience", {
          method: "POST",
          body: JSON.stringify(payload),
        });
    setSaving(false);
    if (res.ok) {
      pushToast(editingId ? "Experience updated" : "Experience added", "success");
      setEditorOpen(false);
      load();
    } else pushToast(res.error || "Save failed", "error");
  };

  const handleReorder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    setRows(next);
    await adminFetch("/api/admin/experience/reorder", {
      method: "PATCH",
      body: JSON.stringify({ ids: next.map((r) => r._id) }),
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminFetch(`/api/admin/experience/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleteTarget(null);
    if (res.ok) {
      pushToast("Experience deleted", "success");
      load();
    } else pushToast(res.error || "Delete failed", "error");
  };

  if (loading) return <LoadingIndicator label="Loading experience..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">... /Experience ...</p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            Work Experience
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
          <span>Add Experience</span>
        </Button>
      </div>

      {rows.length === 0 ? (
        <Card className="text-center text-sm text-fg-muted">
          No experience entries yet.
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
                  <h2 className="break-words font-mono text-sm font-semibold text-fg-primary">
                    {item.role} — {item.company}
                  </h2>
                  {item.isCurrent && <Badge variant="success">Current</Badge>}
                  {!item.isVisible && <Badge variant="warning">Hidden</Badge>}
                </div>
                <p className="mt-1 font-mono text-xs text-fg-muted">
                  {toDateInput(item.startDate)} →{" "}
                  {item.isCurrent ? "Present" : toDateInput(item.endDate)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button size="sm" variant="ghost" aria-label={`Move ${item.role} up`} disabled={idx === 0} onClick={() => handleReorder(idx, -1)}>
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button size="sm" variant="ghost" aria-label={`Move ${item.role} down`} disabled={idx === rows.length - 1} onClick={() => handleReorder(idx, 1)}>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button size="sm" variant="secondary" aria-label={`Edit ${item.role} at ${item.company}`} onClick={() => openEdit(item)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button size="sm" variant="danger" aria-label={`Delete ${item.role} at ${item.company}`} onClick={() => setDeleteTarget(item)}>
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
        title={editingId ? "Edit Experience" : "New Experience"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              required
            />
            <Input
              label="Role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              required
            />
            <Input
              label="Stack / Focus"
              value={form.stackFocus}
              onChange={(e) => setForm({ ...form, stackFocus: e.target.value })}
            />
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <Input
              label="Start Date"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              required
            />
            <Input
              label="End Date"
              type="date"
              disabled={form.isCurrent}
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
          <ToggleField
            label="Currently Working Here"
            checked={form.isCurrent}
            onChange={(checked) => setForm({ ...form, isCurrent: checked })}
          />
          <Textarea
            label="Responsibilities (one bullet per line)"
            rows={5}
            value={form.bulletsText}
            onChange={(e) => setForm({ ...form, bulletsText: e.target.value })}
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
        title="Delete Experience"
        description={`Delete "${deleteTarget?.role} at ${deleteTarget?.company}"?`}
      />
    </div>
  );
}
