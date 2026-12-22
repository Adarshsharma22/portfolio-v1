"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Card, Input, LoadingIndicator, Modal, useToast } from "@/components/ui";
import { adminFetch } from "../admin-api";
import { ConfirmDeleteModal } from "../ConfirmDeleteModal";
import { ToggleField } from "../ToggleField";

interface EducationItem {
  _id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  gradeOrNote: string;
  isVisible: boolean;
}

const BLANK = {
  degree: "",
  institution: "",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  gradeOrNote: "",
  isVisible: true,
};

function toDateInput(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 10);
}

export function EducationManager() {
  const { pushToast } = useToast();
  const [rows, setRows] = useState<EducationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EducationItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<EducationItem[]>("/api/admin/education");
    if (res.ok && res.data) setRows(res.data);
    else pushToast(res.error || "Failed to load education", "error");
    setLoading(false);
  }, [pushToast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      endDate: form.isCurrent || !form.endDate ? null : form.endDate,
      displayOrder: editingId ? undefined : rows.length,
    };
    const res = editingId
      ? await adminFetch(`/api/admin/education/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
      : await adminFetch("/api/admin/education", {
          method: "POST",
          body: JSON.stringify(payload),
        });
    setSaving(false);
    if (res.ok) {
      pushToast(editingId ? "Education updated" : "Education added", "success");
      setEditorOpen(false);
      load();
    } else pushToast(res.error || "Save failed", "error");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminFetch(`/api/admin/education/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleteTarget(null);
    if (res.ok) {
      pushToast("Education deleted", "success");
      load();
    } else pushToast(res.error || "Delete failed", "error");
  };

  if (loading) return <LoadingIndicator label="Loading education..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">... /Education ...</p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            Education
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
          <span>Add Education</span>
        </Button>
      </div>

      {rows.length === 0 ? (
        <Card className="text-center text-sm text-fg-muted">
          No education entries yet.
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((item) => (
            <Card
              key={item._id}
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="break-words font-mono text-sm font-semibold text-fg-primary">
                    {item.degree}
                  </h2>
                  {!item.isVisible && <Badge variant="warning">Hidden</Badge>}
                </div>
                <p className="mt-1 break-words text-xs text-fg-secondary">
                  {item.institution} {item.location ? `· ${item.location}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  aria-label={`Edit ${item.degree}`}
                  onClick={() => {
                    setEditingId(item._id);
                    setForm({
                      degree: item.degree,
                      institution: item.institution,
                      location: item.location,
                      startDate: toDateInput(item.startDate),
                      endDate: toDateInput(item.endDate),
                      isCurrent: item.isCurrent,
                      gradeOrNote: item.gradeOrNote,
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
                  aria-label={`Delete ${item.degree}`}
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
        title={editingId ? "Edit Education" : "New Education"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Degree"
            value={form.degree}
            onChange={(e) => setForm({ ...form, degree: e.target.value })}
            required
          />
          <Input
            label="Institution"
            value={form.institution}
            onChange={(e) => setForm({ ...form, institution: e.target.value })}
            required
          />
          <Input
            label="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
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
          <Input
            label="Grade / Note (optional)"
            value={form.gradeOrNote}
            onChange={(e) => setForm({ ...form, gradeOrNote: e.target.value })}
          />
          <ToggleField
            label="Currently Enrolled"
            checked={form.isCurrent}
            onChange={(checked) => setForm({ ...form, isCurrent: checked })}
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
        title="Delete Education"
        description={`Delete "${deleteTarget?.degree}"?`}
      />
    </div>
  );
}
