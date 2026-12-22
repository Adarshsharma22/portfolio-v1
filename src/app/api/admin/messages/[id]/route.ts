import { apiError, apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB, isValidObjectId } from "@/lib/db";
import { ContactMessage } from "@/models";
import { messageUpdateSchema } from "@/validations/cms.schema";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    if (!isValidObjectId(id)) return apiError("Invalid message ID", 400);

    const raw = await parseJsonBody(request);
    const parsed = messageUpdateSchema.parse(raw);

    await connectDB();
    const updated = await ContactMessage.findByIdAndUpdate(
      id,
      { $set: parsed },
      { returnDocument: "after", runValidators: true }
    )
      .select("-ipHash")
      .lean();
    if (!updated) return apiError("Message not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "ContactMessage",
      entityId: id,
      summary: `Updated message status: ${updated.status}`,
    });

    return apiSuccess(updated, { message: "Message updated" });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    if (!isValidObjectId(id)) return apiError("Invalid message ID", 400);

    await connectDB();
    const deleted = await ContactMessage.findByIdAndDelete(id).lean();
    if (!deleted) return apiError("Message not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "delete",
      entityType: "ContactMessage",
      entityId: id,
      summary: `Deleted contact message from ${deleted.email}`,
    });

    return apiSuccess({ deleted: true }, { message: "Message deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}
