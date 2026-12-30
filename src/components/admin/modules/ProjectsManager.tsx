"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  LoadingIndicator,
  Modal,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { slugify } from "@/lib/utils";
import { adminFetch } from "../admin-api";
import { CloudinaryUploader } from "../CloudinaryUploader";
import { ConfirmDeleteModal } from "../ConfirmDeleteModal";
import { ToggleField } from "../ToggleField";

interface ProjectItem {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  bullets: string[];
  techStack: string[];
  category: string;
  githubUrl: string;
  liveUrl: string;
  coverImage: { url: string; publicId: string; alt: string; focalX: number; focalY: number };
  isFeatured: boolean;
  status: "draft" | "published";
  displayOrder: number;
}

const BLANK_FORM = {
  title: "",
  slug: "",
  shortDescription: "",
  bulletsText: "",
  techStackText: "",
  category: "Full-Stack",
  githubUrl: "",
  liveUrl: "",
  coverUrl: "",
  coverPublicId: "",
  coverAlt: "",
  isFeatured: true,
  status: "published" as "draft" | "published",
};

export function ProjectsManager() {
  const { pushToast } = useToast();
  const [rows, setRows] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(BLANK_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<ProjectItem[]>("/api/admin/projects");
    if (res.ok && res.data) setRows(res.data);
    else pushToast(res.error || "Failed to load projects", "error");
    setLoading(false);
  }, [pushToast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(BLANK_FORM);
    setFieldErrors({});
    setEditorOpen(true);
  };

  const openEdit = (p: ProjectItem) => {
    setEditingId(p._id);
    setFieldErrors({});
    setForm({
      title: p.title,
      slug: p.slug,
      shortDescription: p.shortDescription,
      bulletsText: p.bullets.join("\n"),
      techStackText: p.techStack.join(", "),
      category: p.category,
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl,
      coverUrl: p.coverImage?.url ?? "",
      coverPublicId: p.coverImage?.publicId ?? "",
      coverAlt: p.coverImage?.alt ?? "",
      isFeatured: p.isFeatured,
      status: p.status,
    });
    setEditorOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    // Fast client-side check for common validation limits before hitting the API
    const trimmedDesc = form.shortDescription.trim();
    const clientErrors: Record<string, string> = {};
    if (trimmedDesc.length < 10) {
      clientErrors.shortDescription = "Short description must be at least 10 characters.";
    } else if (trimmedDesc.length > 360) {
      clientErrors.shortDescription = `Short description must be 360 characters or fewer (currently ${trimmedDesc.length}). Move extra details into Bullet Highlights.`;
    }
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      pushToast(Object.values(clientErrors)[0], "error");
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      shortDescription: trimmedDesc,
      bullets: form.bulletsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      techStack: form.techStackText
        .split(/[,•|]/)
        .map((s) => s.trim())
        .filter(Boolean),
      category: form.category,
      githubUrl: form.githubUrl,
      liveUrl: form.liveUrl,
      coverImage: {
        url: form.coverUrl,
        publicId: form.coverPublicId,
        alt: form.coverAlt || form.title,
        focalX: 50,
        focalY: 50,
      },
      isFeatured: form.isFeatured,
      status: form.status,
      displayOrder: editingId ? undefined : rows.length,
    };

    const res = editingId
      ? await adminFetch(`/api/admin/projects/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        })
      : await adminFetch("/api/admin/projects", {
          method: "POST",
          body: JSON.stringify(payload),
        });

    setSaving(false);
    if (res.ok) {
      pushToast(editingId ? "Project updated" : "Project created", "success");
      setEditorOpen(false);
      setFieldErrors({});
      load();
    } else {
      if (res.details) {
        const mapped: Record<string, string> = {};
        for (const [key, messages] of Object.entries(res.details)) {
          const baseKey = key.split(".")[0];
          if (messages[0] && !mapped[baseKey]) mapped[baseKey] = messages[0];
        }
        setFieldErrors(mapped);
        const firstDetail = Object.entries(res.details)
          .map(([k, msgs]) => `${k}: ${msgs[0]}`)
          .find(Boolean);
        pushToast(firstDetail || res.error || "Save failed", "error");
      } else {
        pushToast(res.error || "Save failed", "error");
      }
    }
  };

  const handleReorder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    setRows(next);
    const res = await adminFetch("/api/admin/projects/reorder", {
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
    const res = await adminFetch(`/api/admin/projects/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleteTarget(null);
    if (res.ok) {
      pushToast("Project deleted", "success");
      load();
    } else {
      pushToast(res.error || "Delete failed", "error");
    }
  };

  if (loading) return <LoadingIndicator label="Loading projects..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-fg-muted">... /Projects ...</p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            Projects Manager
          </h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Project</span>
        </Button>
      </div>

      {rows.length === 0 ? (
        <Card className="text-center text-sm text-fg-muted">
          No projects found. Add a project to publish it on your portfolio.
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((p, idx) => (
            <Card
              key={p._id}
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-mono text-sm font-semibold text-fg-primary">
                    {p.title}
                  </h2>
                  <Badge variant={p.status === "published" ? "success" : "warning"}>
                    {p.status}
                  </Badge>
                  {p.isFeatured && <Badge variant="accent">Featured</Badge>}
                </div>
                <p className="mt-1 font-mono text-[11px] text-fg-muted">
                  /projects/{p.slug} · {p.category}
                </p>
                <p className="mt-1 text-xs text-fg-secondary line-clamp-2">
                  {p.shortDescription}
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
                  aria-label={`Edit ${p.title}`}
                  onClick={() => openEdit(p)}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  aria-label={`Delete ${p.title}`}
                  onClick={() => setDeleteTarget(p)}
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
        title={editingId ? "Edit Project" : "New Project"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Project Title"
              value={form.title}
              error={fieldErrors.title}
              onChange={(e) => {
                const title = e.target.value;
                setForm({
                  ...form,
                  title,
                  slug: editingId ? form.slug : slugify(title),
                });
              }}
              required
            />
            <Input
              label="URL Slug"
              value={form.slug}
              error={fieldErrors.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required
            />
            <Input
              label="Category"
              value={form.category}
              error={fieldErrors.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as "draft" | "published",
                })
              }
              options={[
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft (hidden)" },
              ]}
            />
          </div>

          <Textarea
            label="Short Description"
            rows={3}
            value={form.shortDescription}
            error={fieldErrors.shortDescription}
            helperText={`${form.shortDescription.trim().length} / 360 characters — used on project cards. Put longer details in Bullet Highlights below.`}
            onChange={(e) => {
              setForm({ ...form, shortDescription: e.target.value });
              if (fieldErrors.shortDescription) {
                setFieldErrors((prev) => ({ ...prev, shortDescription: "" }));
              }
            }}
            required
          />

          <Textarea
            label="Bullet Highlights (one per line)"
            rows={4}
            value={form.bulletsText}
            error={fieldErrors.bullets}
            onChange={(e) => setForm({ ...form, bulletsText: e.target.value })}
          />

          <Input
            label="Tech Stack (comma or • separated)"
            value={form.techStackText}
            error={fieldErrors.techStack}
            onChange={(e) => setForm({ ...form, techStackText: e.target.value })}
            placeholder="React.js, Node.js, MongoDB"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="GitHub URL (optional)"
              placeholder="Leave empty until ready"
              value={form.githubUrl}
              error={fieldErrors.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            />
            <Input
              label="Live Demo URL (optional)"
              placeholder="Leave empty until ready"
              value={form.liveUrl}
              error={fieldErrors.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
            />
          </div>

          <div className="space-y-2 rounded-xl border border-border-default bg-surface-elevated p-4">
            <p className="font-mono text-xs text-fg-secondary">Cover Image</p>
            {form.coverUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.coverUrl}
                alt={form.coverAlt || form.title}
                className="h-32 w-auto rounded-lg border border-border-default object-cover"
              />
            )}
            <CloudinaryUploader
              folder="projects"
              label="Upload Cover Image"
              onUploaded={(asset) =>
                setForm({
                  ...form,
                  coverUrl: asset.secureUrl,
                  coverPublicId: asset.publicId,
                })
              }
            />
          </div>

          <ToggleField
            label="Featured in Hero Carousel"
            checked={form.isFeatured}
            onChange={(checked) => setForm({ ...form, isFeatured: checked })}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Project
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Project"
        description={`Delete "${deleteTarget?.title}"? Associated Cloudinary cover image will also be removed.`}
      />
    </div>
  );
}
