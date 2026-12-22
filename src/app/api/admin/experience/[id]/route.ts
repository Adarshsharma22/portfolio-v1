import { apiError, apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB, isValidObjectId } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { Experience } from "@/models";
import { experienceSchema } from "@/validations/cms.schema";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    if (!isValidObjectId(id)) return apiError("Invalid experience ID", 400);

    const raw = await parseJsonBody(request);
    const parsed = experienceSchema.partial().parse(raw);

    const updatePayload: Record<string, unknown> = { ...parsed };
    if (parsed.startDate) updatePayload.startDate = new Date(parsed.startDate);
    if (parsed.isCurrent === true) {
      updatePayload.endDate = null;
    } else if (parsed.endDate !== undefined) {
      updatePayload.endDate = parsed.endDate ? new Date(parsed.endDate) : null;
    }

    await connectDB();
    const updated = await Experience.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { returnDocument: "after", runValidators: true }
    ).lean();
    if (!updated) return apiError("Experience entry not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "Experience",
      entityId: id,
      summary: `Updated experience: ${updated.company}`,
    });

    revalidatePortfolioTags(["experience"]);
    return apiSuccess(updated, { message: "Experience updated" });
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
    if (!isValidObjectId(id)) return apiError("Invalid experience ID", 400);

    await connectDB();
    const deleted = await Experience.findByIdAndDelete(id).lean();
    if (!deleted) return apiError("Experience entry not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "delete",
      entityType: "Experience",
      entityId: id,
      summary: `Deleted experience: ${deleted.company}`,
    });

    revalidatePortfolioTags(["experience"]);
    return apiSuccess({ deleted: true }, { message: "Experience deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}
