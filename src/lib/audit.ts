import "server-only";
import { AuditLog } from "@/models";

export async function recordAuditLog(params: {
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary?: string;
}) {
  try {
    await AuditLog.create({
      actorId: params.actorId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? "",
      summary: (params.summary ?? "").slice(0, 240),
    });
  } catch (err) {
    console.error(
      "[AuditLog] Write failed:",
      err instanceof Error ? err.message : "Unknown error"
    );
  }
}
