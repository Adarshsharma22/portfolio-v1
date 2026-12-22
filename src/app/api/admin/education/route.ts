import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { Education } from "@/models";
import { educationSchema } from "@/validations/cms.schema";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();
    const docs = await Education.find()
      .sort({ displayOrder: 1, startDate: -1 })
      .lean();
    return apiSuccess(docs);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const raw = await parseJsonBody(request);
    const parsed = educationSchema.parse(raw);

    await connectDB();
    const created = await Education.create({
      ...parsed,
      startDate: new Date(parsed.startDate),
      endDate: parsed.isCurrent || !parsed.endDate ? null : new Date(parsed.endDate),
    });

    await recordAuditLog({
      actorId: admin.id,
      action: "create",
      entityType: "Education",
      entityId: String(created._id),
      summary: `Created education: ${created.degree}`,
    });

    revalidatePortfolioTags(["education"]);
    return apiSuccess(created, { status: 201, message: "Education added" });
  } catch (error) {
    return handleApiError(error);
  }
}
