import { apiError, apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB, isValidObjectId } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { Education } from "@/models";
import { educationSchema } from "@/validations/cms.schema";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    if (!isValidObjectId(id)) return apiError("Invalid education ID", 400);

    const raw = await parseJsonBody(request);
    const parsed = educationSchema.partial().parse(raw);

    const updatePayload: Record<string, unknown> = { ...parsed };
    if (parsed.startDate) updatePayload.startDate = new Date(parsed.startDate);
    if (parsed.isCurrent === true) {
      updatePayload.endDate = null;
    } else if (parsed.endDate !== undefined) {
      updatePayload.endDate = parsed.endDate ? new Date(parsed.endDate) : null;
    }

    await connectDB();
    const updated = await Education.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { returnDocument: "after", runValidators: true }
    ).lean();
    if (!updated) return apiError("Education entry not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "Education",
      entityId: id,
      summary: `Updated education: ${updated.degree}`,
    });

    revalidatePortfolioTags(["education"]);
    return apiSuccess(updated, { message: "Education updated" });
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
    if (!isValidObjectId(id)) return apiError("Invalid education ID", 400);

    await connectDB();
    const deleted = await Education.findByIdAndDelete(id).lean();
    if (!deleted) return apiError("Education entry not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "delete",
      entityType: "Education",
      entityId: id,
      summary: `Deleted education: ${deleted.degree}`,
    });

    revalidatePortfolioTags(["education"]);
    return apiSuccess({ deleted: true }, { message: "Education deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}
