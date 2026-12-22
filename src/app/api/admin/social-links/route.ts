import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { SocialLink } from "@/models";
import { socialLinkSchema } from "@/validations/cms.schema";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();
    const docs = await SocialLink.find().sort({ displayOrder: 1 }).lean();
    return apiSuccess(docs);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const raw = await parseJsonBody(request);
    const parsed = socialLinkSchema.parse(raw);

    await connectDB();
    const created = await SocialLink.create(parsed);

    await recordAuditLog({
      actorId: admin.id,
      action: "create",
      entityType: "SocialLink",
      entityId: String(created._id),
      summary: `Created social link: ${created.platform}`,
    });

    revalidatePortfolioTags(["social"], ["/", "/projects/[slug]"]);
    return apiSuccess(created, { status: 201, message: "Social link created" });
  } catch (error) {
    return handleApiError(error);
  }
}
