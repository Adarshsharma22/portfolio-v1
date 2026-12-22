import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { ResumeAsset } from "@/models";
import { resumeCreateSchema } from "@/validations/cms.schema";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();
    const docs = await ResumeAsset.find().sort({ uploadedAt: -1 }).lean();
    return apiSuccess(docs);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const raw = await parseJsonBody(request);
    const parsed = resumeCreateSchema.parse(raw);

    await connectDB();

    if (parsed.setActive) {
      await ResumeAsset.updateMany(
        { isActive: true },
        { $set: { isActive: false } }
      );
    }

    const created = await ResumeAsset.create({
      label: parsed.label,
      versionTag: parsed.versionTag,
      publicId: parsed.publicId,
      secureUrl: parsed.secureUrl,
      originalFilename: parsed.originalFilename,
      fileSizeBytes: parsed.fileSizeBytes,
      downloadCount: 0,
      isActive: parsed.setActive,
      uploadedAt: new Date(),
    });

    await recordAuditLog({
      actorId: admin.id,
      action: "create",
      entityType: "ResumeAsset",
      entityId: String(created._id),
      summary: `Uploaded resume: ${created.label} (${created.versionTag})`,
    });

    revalidatePortfolioTags(["resume"]);
    return apiSuccess(created, { status: 201, message: "Resume uploaded" });
  } catch (error) {
    return handleApiError(error);
  }
}
