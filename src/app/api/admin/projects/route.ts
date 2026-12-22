import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { Project } from "@/models";
import { projectSchema } from "@/validations/cms.schema";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();
    const docs = await Project.find()
      .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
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
    const parsed = projectSchema.parse(raw);

    await connectDB();
    const created = await Project.create(parsed);

    await recordAuditLog({
      actorId: admin.id,
      action: "create",
      entityType: "Project",
      entityId: String(created._id),
      summary: `Created project: ${created.title} (${created.status})`,
    });

    revalidatePortfolioTags(["projects"], ["/", "/projects/[slug]", "/sitemap.xml"]);
    return apiSuccess(created, { status: 201, message: "Project created" });
  } catch (error) {
    return handleApiError(error);
  }
}
