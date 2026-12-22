import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { SkillCategory } from "@/models";
import { skillCategorySchema } from "@/validations/cms.schema";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();
    const docs = await SkillCategory.find().sort({ displayOrder: 1 }).lean();
    return apiSuccess(docs);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const raw = await parseJsonBody(request);
    const parsed = skillCategorySchema.parse(raw);

    await connectDB();

    if (parsed.isHighlighted) {
      await SkillCategory.updateMany(
        { kind: parsed.kind, isHighlighted: true },
        { $set: { isHighlighted: false } }
      );
    }

    const created = await SkillCategory.create(parsed);

    await recordAuditLog({
      actorId: admin.id,
      action: "create",
      entityType: "SkillCategory",
      entityId: String(created._id),
      summary: `Created skill category: ${created.title}`,
    });

    revalidatePortfolioTags(["skills"]);
    return apiSuccess(created, { status: 201, message: "Skill category created" });
  } catch (error) {
    return handleApiError(error);
  }
}
