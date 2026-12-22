import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { SINGLETON_KEY } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { ThemeSettings } from "@/models";
import { themeSettingsSchema } from "@/validations/cms.schema";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();
    const doc = await ThemeSettings.findOne({ key: SINGLETON_KEY }).lean();
    return apiSuccess(doc);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const raw = await parseJsonBody(request);
    const parsed = themeSettingsSchema.parse(raw);

    await connectDB();
    const updated = await ThemeSettings.findOneAndUpdate(
      { key: SINGLETON_KEY },
      { $set: { ...parsed, key: SINGLETON_KEY } },
      { upsert: true, returnDocument: "after", runValidators: true }
    ).lean();

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "ThemeSettings",
      entityId: SINGLETON_KEY,
      summary: `Default theme set to ${parsed.defaultTheme}`,
    });

    revalidatePortfolioTags(["theme"], ["/", "/projects/[slug]"]);
    return apiSuccess(updated, { message: "Theme settings saved" });
  } catch (error) {
    return handleApiError(error);
  }
}
