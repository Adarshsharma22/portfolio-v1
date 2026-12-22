import { apiError, apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB, isValidObjectId } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { SocialLink } from "@/models";
import { socialLinkSchema } from "@/validations/cms.schema";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    if (!isValidObjectId(id)) return apiError("Invalid social link ID", 400);

    const raw = await parseJsonBody(request);
    const parsed = socialLinkSchema.partial().parse(raw);

    await connectDB();
    const updated = await SocialLink.findByIdAndUpdate(
      id,
      { $set: parsed },
      { returnDocument: "after", runValidators: true }
    ).lean();
    if (!updated) return apiError("Social link not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "SocialLink",
      entityId: id,
      summary: `Updated social link: ${updated.platform}`,
    });

    revalidatePortfolioTags(["social"], ["/", "/projects/[slug]"]);
    return apiSuccess(updated, { message: "Social link updated" });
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
    if (!isValidObjectId(id)) return apiError("Invalid social link ID", 400);

    await connectDB();
    const deleted = await SocialLink.findByIdAndDelete(id).lean();
    if (!deleted) return apiError("Social link not found", 404);

    await recordAuditLog({
      actorId: admin.id,
      action: "delete",
      entityType: "SocialLink",
      entityId: id,
      summary: `Deleted social link: ${deleted.platform}`,
    });

    revalidatePortfolioTags(["social"], ["/", "/projects/[slug]"]);
    return apiSuccess({ deleted: true }, { message: "Social link deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}
