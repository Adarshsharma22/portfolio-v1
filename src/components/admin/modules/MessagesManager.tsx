"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, Search, Trash2 } from "lucide-react";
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
import { adminFetch } from "../admin-api";
import { ConfirmDeleteModal } from "../ConfirmDeleteModal";

interface MessageItem {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "replied" | "archived";
  adminNotes: string;
  emailNotificationStatus: "pending" | "sent" | "failed" | "skipped";
  emailNotificationError: string;
  createdAt: string;
}

interface MessagesResponse {
  items: MessageItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  unreadCount: number;
}

export function MessagesManager() {
  const { pushToast } = useToast();
  const [items, setItems] = useState<MessageItem[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<MessageItem | null>(null);
  const [notes, setNotes] = useState("");
  const [statusDraft, setStatusDraft] = useState<MessageItem["status"]>("read");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MessageItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (statusFilter) params.set("status", statusFilter);
    if (query.trim()) params.set("q", query.trim());

    const res = await adminFetch<MessagesResponse>(
      `/api/admin/messages?${params.toString()}`
    );
    if (res.ok && res.data) {
      setItems(res.data.items);
      setTotalPages(res.data.pagination.totalPages);
    } else {
      pushToast(res.error || "Failed to load messages", "error");
    }
    setLoading(false);
  }, [page, query, statusFilter, pushToast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const openMessage = async (msg: MessageItem) => {
    setSelected(msg);
    setNotes(msg.adminNotes || "");
    const nextStatus = msg.status === "unread" ? "read" : msg.status;
    setStatusDraft(nextStatus);
    if (msg.status === "unread") {
      await adminFetch(`/api/admin/messages/${msg._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "read" }),
      });
      load();
    }
  };

  const handleUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    const res = await adminFetch(`/api/admin/messages/${selected._id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: statusDraft, adminNotes: notes }),
    });
    setSaving(false);
    if (res.ok) {
      pushToast("Message updated", "success");
      setSelected(null);
      load();
    } else pushToast(res.error || "Update failed", "error");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminFetch(`/api/admin/messages/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleteTarget(null);
    if (selected?._id === deleteTarget._id) setSelected(null);
    if (res.ok) {
      pushToast("Message deleted", "success");
      load();
    } else pushToast(res.error || "Delete failed", "error");
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs text-fg-muted">... /Messages ...</p>
        <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
          Contact Inbox
        </h1>
      </div>

      <Card className="grid gap-3 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-7">
          <Input
            label="Search"
            placeholder="Search by name, email, or subject..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All statuses" },
              { value: "unread", label: "Unread" },
              { value: "read", label: "Read" },
              { value: "replied", label: "Replied" },
              { value: "archived", label: "Archived" },
            ]}
          />
        </div>
        <div className="sm:col-span-2">
          <Button variant="secondary" className="w-full" onClick={load}>
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Filter</span>
          </Button>
        </div>
      </Card>

      {loading ? (
        <LoadingIndicator label="Loading messages..." />
      ) : items.length === 0 ? (
        <Card className="text-center text-sm text-fg-muted">
          No messages match your filter.
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((msg) => (
            <Card
              key={msg._id}
              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <button
                type="button"
                onClick={() => openMessage(msg)}
                className="min-w-0 flex-1 text-left cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-fg-primary">
                    {msg.subject}
                  </span>
                  <Badge variant={msg.status === "unread" ? "accent" : "default"}>
                    {msg.status}
                  </Badge>
                  <Badge
                    variant={
                      msg.emailNotificationStatus === "sent"
                        ? "success"
                        : msg.emailNotificationStatus === "failed"
                        ? "danger"
                        : "default"
                    }
                  >
                    email: {msg.emailNotificationStatus}
                  </Badge>
                </div>
                <p className="mt-1 break-words text-xs text-fg-secondary">
                  {msg.name} &lt;{msg.email}&gt; ·{" "}
                  {new Date(msg.createdAt).toLocaleString()}
                </p>
              </button>
              <Button
                size="sm"
                variant="danger"
                aria-label={`Delete message from ${msg.name}`}
                className="self-start sm:self-center shrink-0"
                onClick={() => setDeleteTarget(msg)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            size="sm"
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="font-mono text-xs text-fg-muted">
            Page {page} / {totalPages}
          </span>
          <Button
            size="sm"
            variant="secondary"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject}
        description={
          selected ? `${selected.name} (${selected.email})` : undefined
        }
        size="lg"
      >
        {selected && (
          <div className="space-y-4">
            <div className="break-words rounded-xl border border-border-default bg-surface-elevated p-4 text-sm leading-relaxed text-fg-primary whitespace-pre-wrap">
              {selected.message}
            </div>
            {selected.emailNotificationError && (
              <p className="font-mono text-[11px] text-fg-muted">
                Email notice: {selected.emailNotificationError}
              </p>
            )}
            <Select
              label="Status"
              value={statusDraft}
              onChange={(e) =>
                setStatusDraft(e.target.value as MessageItem["status"])
              }
              options={[
                { value: "unread", label: "Unread" },
                { value: "read", label: "Read" },
                { value: "replied", label: "Replied" },
                { value: "archived", label: "Archived" },
              ]}
            />
            <Textarea
              label="Internal Admin Notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(
                  `Re: ${selected.subject}`
                )}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border-default px-4 text-xs text-fg-primary hover:border-border-strong"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reply via Email</span>
              </a>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setSelected(null)}>
                  Close
                </Button>
                <Button onClick={handleUpdate} loading={saving}>
                  Save Status
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Message"
        description={`Permanently delete message from "${deleteTarget?.name}"?`}
      />
    </div>
  );
}
