"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Download, Eye, Trash2 } from "lucide-react";
import { Badge, Button, Card, Input, LoadingIndicator, Modal, useToast } from "@/components/ui";
import { adminFetch } from "../admin-api";
import { CloudinaryUploader } from "../CloudinaryUploader";
import { ConfirmDeleteModal } from "../ConfirmDeleteModal";

interface ResumeItem {
  _id: string;
  label: string;
  versionTag: string;
  publicId: string;
  secureUrl: string;
  originalFilename: string;
  fileSizeBytes: number;
  downloadCount: number;
  isActive: boolean;
  uploadedAt: string;
}

export function ResumeManager() {
  const { pushToast } = useToast();
  const [rows, setRows] = useState<ResumeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [label, setLabel] = useState("Adarsh Sharma — Resume");
  const [versionTag, setVersionTag] = useState("v1");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ResumeItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await adminFetch<ResumeItem[]>("/api/admin/resume");
    if (res.ok && res.data) setRows(res.data);
    else pushToast(res.error || "Failed to load resumes", "error");
    setLoading(false);
  }, [pushToast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const handleUploaded = async (asset: {
    publicId: string;
    secureUrl: string;
    bytes: number;
    originalFilename: string;
  }) => {
    const res = await adminFetch("/api/admin/resume", {
      method: "POST",
      body: JSON.stringify({
        label: label.trim() || "Resume",
        versionTag: versionTag.trim() || `v${rows.length + 1}`,
        publicId: asset.publicId,
        secureUrl: asset.secureUrl,
        originalFilename: asset.originalFilename,
        fileSizeBytes: asset.bytes,
        setActive: true,
      }),
    });
    if (res.ok) {
      pushToast("Resume saved & activated", "success");
      load();
    } else pushToast(res.error || "Failed to save resume metadata", "error");
  };

  const activate = async (id: string) => {
    const res = await adminFetch(`/api/admin/resume/${id}/activate`, {
      method: "PATCH",
    });
    if (res.ok) {
      pushToast("Active resume updated", "success");
      load();
    } else pushToast(res.error || "Failed to activate resume", "error");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminFetch(`/api/admin/resume/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleteTarget(null);
    if (res.ok) {
      pushToast("Resume deleted", "success");
      load();
    } else pushToast(res.error || "Delete failed", "error");
  };

  if (loading) return <LoadingIndicator label="Loading resume versions..." />;

  const active = rows.find((r) => r.isActive);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs text-fg-muted">... /Resume ...</p>
        <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
          Resume PDF Manager
        </h1>
      </div>

      <Card className="space-y-4">
        <h2 className="font-mono text-sm font-semibold text-fg-primary">
          Upload New Resume PDF (max 5 MB)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Display Label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <Input
            label="Version Tag"
            value={versionTag}
            onChange={(e) => setVersionTag(e.target.value)}
            placeholder="v1, Dec-2026, etc."
          />
        </div>
        <CloudinaryUploader
          folder="resume"
          label="Upload PDF & Set Active"
          onUploaded={handleUploaded}
        />
      </Card>

      {rows.length === 0 ? (
        <Card className="text-center text-sm text-fg-muted">
          No resumes uploaded yet. Upload a PDF above to enable public download
          and preview.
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
                    {item.label}
                  </h2>
                  <Badge>{item.versionTag}</Badge>
                  {item.isActive && <Badge variant="success">Active</Badge>}
                </div>
                <p className="mt-1 break-all font-mono text-xs text-fg-muted">
                  {item.originalFilename} · {(item.fileSizeBytes / 1024).toFixed(1)} KB ·{" "}
                  {item.downloadCount} downloads
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {item.isActive && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setPreviewOpen(true)}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </Button>
                    <a
                      href="/api/public/resume/download"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border-default px-3.5 text-xs text-fg-primary hover:border-border-strong"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </a>
                  </>
                )}
                {!item.isActive && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => activate(item._id)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Activate</span>
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="danger"
                  aria-label={`Delete ${item.label}`}
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {active && (
        <Modal
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          title={active.label}
          size="xl"
        >
          <div className="aspect-[4/5] max-h-[68vh] w-full overflow-hidden rounded-xl border border-border-default bg-page">
            <iframe
              src="/api/public/resume/download?inline=1"
              title="Active resume preview"
              className="h-full w-full"
            />
          </div>
        </Modal>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Resume Version"
        description={`Delete "${deleteTarget?.label}" (${deleteTarget?.versionTag})?`}
      />
    </div>
  );
}
