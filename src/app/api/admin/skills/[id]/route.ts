import { apiError, apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB, isValidObjectId } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { SkillCategory } from "@/models";
import { skillCategorySchema } from "@/validations/cms.schema";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    if (!isValidObjectId(id)) return apiError("Invalid skill category ID", 400);

    const raw = await parseJsonBody(request);
    const parsed = skillCategorySchema.partial().parse(raw);

    await connectDB();

    if (parsed.isHighlighted) {
      await SkillCategory.updateMany(
        { _id: { $ne: id }, isHighlighted: true },
        { $set: { isHighlighted: false } }
      );
    }

    const updated = await SkillCategory.findByIdAndUpdate(
      id,
      { $set: parsed },
      { returnDocument: "after", runValidators: true }
    ).lean();

    if (!updated) return apiError("Skill category not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "SkillCategory",
      entityId: id,
      summary: `Updated skill category: ${updated.title}`,
    });

    revalidatePortfolioTags(["skills"]);
    return apiSuccess(updated, { message: "Skill category updated" });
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
    if (!isValidObjectId(id)) return apiError("Invalid skill category ID", 400);

    await connectDB();
    const deleted = await SkillCategory.findByIdAndDelete(id).lean();
    if (!deleted) return apiError("Skill category not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "delete",
      entityType: "SkillCategory",
      entityId: id,
      summary: `Deleted skill category: ${deleted.title}`,
    });

    revalidatePortfolioTags(["skills"]);
    return apiSuccess({ deleted: true }, { message: "Skill category deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}
