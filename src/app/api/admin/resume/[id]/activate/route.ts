import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB, isValidObjectId } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { ResumeAsset } from "@/models";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    if (!isValidObjectId(id)) return apiError("Invalid resume ID", 400);

    await connectDB();
    const target = await ResumeAsset.findById(id).lean();
    if (!target) return apiError("Resume not found", 404);

    await ResumeAsset.updateMany({ isActive: true }, { $set: { isActive: false } });
    const updated = await ResumeAsset.findByIdAndUpdate(
      id,
      { $set: { isActive: true } },
      { returnDocument: "after" }
    ).lean();

    await recordAuditLog({
      actorId: admin.id,
      action: "activate",
      entityType: "ResumeAsset",
      entityId: id,
      summary: `Activated resume: ${target.label}`,
    });

    revalidatePortfolioTags(["resume"]);
    return apiSuccess(updated, { message: "Active resume updated" });
  } catch (error) {
    return handleApiError(error);
  }
}
