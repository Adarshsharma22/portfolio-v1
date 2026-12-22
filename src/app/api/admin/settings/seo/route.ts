import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { SINGLETON_KEY } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { SeoSettings } from "@/models";
import { seoSettingsSchema } from "@/validations/cms.schema";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();
    const doc = await SeoSettings.findOne({ key: SINGLETON_KEY }).lean();
    return apiSuccess(doc);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const raw = await parseJsonBody(request);
    const parsed = seoSettingsSchema.parse(raw);

    await connectDB();
    const existing = await SeoSettings.findOne({ key: SINGLETON_KEY }).lean();

    const updated = await SeoSettings.findOneAndUpdate(
      { key: SINGLETON_KEY },
      { $set: { ...parsed, key: SINGLETON_KEY } },
      { upsert: true, returnDocument: "after", runValidators: true }
    ).lean();

    const oldOg = existing?.ogImage?.publicId;
    const newOg = parsed.ogImage?.publicId;
    if (oldOg && newOg !== undefined && oldOg !== newOg) {
      await destroyCloudinaryAsset(oldOg, "image");
    }

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "SeoSettings",
      entityId: SINGLETON_KEY,
      summary: "Updated SEO settings",
    });

    revalidatePortfolioTags(
      ["seo"],
      ["/", "/projects/[slug]", "/sitemap.xml", "/robots.txt"]
    );
    return apiSuccess(updated, { message: "SEO settings saved" });
  } catch (error) {
    return handleApiError(error);
  }
}
