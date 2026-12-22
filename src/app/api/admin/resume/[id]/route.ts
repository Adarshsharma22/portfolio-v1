import { apiError, apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { connectDB, isValidObjectId } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { ResumeAsset } from "@/models";
import { resumeUpdateSchema } from "@/validations/cms.schema";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    if (!isValidObjectId(id)) return apiError("Invalid resume ID", 400);

    const raw = await parseJsonBody(request);
    const parsed = resumeUpdateSchema.parse(raw);

    await connectDB();
    const updated = await ResumeAsset.findByIdAndUpdate(
      id,
      { $set: parsed },
      { returnDocument: "after", runValidators: true }
    ).lean();
    if (!updated) return apiError("Resume not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "ResumeAsset",
      entityId: id,
      summary: `Updated resume metadata: ${updated.label}`,
    });

    revalidatePortfolioTags(["resume"]);
    return apiSuccess(updated, { message: "Resume updated" });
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
    if (!isValidObjectId(id)) return apiError("Invalid resume ID", 400);

    await connectDB();
    const existing = await ResumeAsset.findById(id).lean();
    if (!existing) return apiError("Resume not found", 404);

    const total = await ResumeAsset.countDocuments();
    if (existing.isActive && total > 1) {
      return apiError(
        "Activate another resume version before deleting the currently active resume.",
        409
      );
    }

    await ResumeAsset.findByIdAndDelete(id);
    if (existing.publicId) {
      await destroyCloudinaryAsset(existing.publicId, "raw");
    }

    await recordAuditLog({
      actorId: admin.id,
      action: "delete",
      entityType: "ResumeAsset",
      entityId: id,
      summary: `Deleted resume: ${existing.label}`,
    });

    revalidatePortfolioTags(["resume"]);
    return apiSuccess({ deleted: true }, { message: "Resume deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}
