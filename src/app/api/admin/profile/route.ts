import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { SINGLETON_KEY } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { SiteProfile } from "@/models";
import { profileSchema } from "@/validations/cms.schema";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();
    const doc = await SiteProfile.findOne({ key: SINGLETON_KEY }).lean();
    return apiSuccess(doc);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const raw = await parseJsonBody(request);
    const parsed = profileSchema.parse(raw);

    await connectDB();
    const existing = await SiteProfile.findOne({ key: SINGLETON_KEY }).lean();

    const updated = await SiteProfile.findOneAndUpdate(
      { key: SINGLETON_KEY },
      { $set: { ...parsed, key: SINGLETON_KEY } },
      { upsert: true, returnDocument: "after", runValidators: true }
    ).lean();

    const oldPublicId = existing?.photo?.publicId;
    const newPublicId = parsed.photo?.publicId;
    if (oldPublicId && newPublicId !== undefined && oldPublicId !== newPublicId) {
      await destroyCloudinaryAsset(oldPublicId, "image");
    }

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "SiteProfile",
      entityId: SINGLETON_KEY,
      summary: `Updated profile (showPhonePublicly=${parsed.showPhonePublicly})`,
    });

    revalidatePortfolioTags(["profile"], ["/", "/projects/[slug]"]);
    return apiSuccess(updated, { message: "Profile saved successfully" });
  } catch (error) {
    return handleApiError(error);
  }
}
