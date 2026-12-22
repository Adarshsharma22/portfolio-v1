import { apiError, apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { connectDB, isValidObjectId } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { Project } from "@/models";
import { projectSchema } from "@/validations/cms.schema";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    if (!isValidObjectId(id)) return apiError("Invalid project ID", 400);

    await connectDB();
    const doc = await Project.findById(id).lean();
    if (!doc) return apiError("Project not found", 404);
    return apiSuccess(doc);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    const { id } = await params;
    if (!isValidObjectId(id)) return apiError("Invalid project ID", 400);

    const raw = await parseJsonBody(request);
    const parsed = projectSchema.partial().parse(raw);

    await connectDB();
    const existing = await Project.findById(id).lean();
    if (!existing) return apiError("Project not found", 404);

    const updated = await Project.findByIdAndUpdate(
      id,
      { $set: parsed },
      { returnDocument: "after", runValidators: true }
    ).lean();

    const oldCover = existing.coverImage?.publicId;
    const newCover = parsed.coverImage?.publicId;
    if (oldCover && newCover !== undefined && oldCover !== newCover) {
      await destroyCloudinaryAsset(oldCover, "image");
    }

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "Project",
      entityId: id,
      summary: `Updated project: ${updated?.title ?? existing.title}`,
    });

    const pathsToRevalidate = [
      "/",
      "/projects/[slug]",
      "/sitemap.xml",
      `/projects/${existing.slug}`,
      ...(updated?.slug && updated.slug !== existing.slug
        ? [`/projects/${updated.slug}`]
        : []),
    ];
    revalidatePortfolioTags(["projects"], pathsToRevalidate);
    return apiSuccess(updated, { message: "Project updated" });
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
    if (!isValidObjectId(id)) return apiError("Invalid project ID", 400);

    await connectDB();
    const deleted = await Project.findByIdAndDelete(id).lean();
    if (!deleted) return apiError("Project not found", 404);

    if (deleted.coverImage?.publicId) {
      await destroyCloudinaryAsset(deleted.coverImage.publicId, "image");
    }

    await recordAuditLog({
      actorId: admin.id,
      action: "delete",
      entityType: "Project",
      entityId: id,
      summary: `Deleted project: ${deleted.title}`,
    });

    revalidatePortfolioTags(
      ["projects"],
      ["/", "/projects/[slug]", "/sitemap.xml", `/projects/${deleted.slug}`]
    );
    return apiSuccess({ deleted: true }, { message: "Project deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}
