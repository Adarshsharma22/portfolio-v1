import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { SINGLETON_KEY } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { SiteSettings } from "@/models";
import { websiteSettingsSchema } from "@/validations/cms.schema";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();
    const doc = await SiteSettings.findOne({ key: SINGLETON_KEY }).lean();
    return apiSuccess(doc);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const raw = await parseJsonBody(request);
    const parsed = websiteSettingsSchema.parse(raw);

    await connectDB();
    const updated = await SiteSettings.findOneAndUpdate(
      { key: SINGLETON_KEY },
      { $set: { ...parsed, key: SINGLETON_KEY } },
      { upsert: true, returnDocument: "after", runValidators: true }
    ).lean();

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "SiteSettings",
      entityId: SINGLETON_KEY,
      summary: "Updated website settings",
    });

    revalidatePortfolioTags(["settings"], ["/", "/projects/[slug]"]);
    return apiSuccess(updated, { message: "Website settings saved" });
  } catch (error) {
    return handleApiError(error);
  }
}
