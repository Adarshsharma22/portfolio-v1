import { apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { recordAuditLog } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth";
import { SINGLETON_KEY } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { revalidatePortfolioTags } from "@/lib/revalidate";
import { AboutContent } from "@/models";
import { objectiveSchema } from "@/validations/cms.schema";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();
    const doc = await AboutContent.findOne({ key: SINGLETON_KEY })
      .select("objective objectiveHighlights")
      .lean();
    return apiSuccess(
      doc ?? { objective: "", objectiveHighlights: [] }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin(request);
    const raw = await parseJsonBody(request);
    const parsed = objectiveSchema.parse(raw);

    await connectDB();
    const updated = await AboutContent.findOneAndUpdate(
      { key: SINGLETON_KEY },
      {
        $set: {
          objective: parsed.objective,
          objectiveHighlights: parsed.objectiveHighlights,
        },
        $setOnInsert: {
          key: SINGLETON_KEY,
          greeting: "Hello! I'm Adarsh.",
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    )
      .select("objective objectiveHighlights")
      .lean();

    await recordAuditLog({
      actorId: admin.id,
      action: "update",
      entityType: "AboutContent",
      entityId: SINGLETON_KEY,
      summary: "Updated Career Objective",
    });

    revalidatePortfolioTags(["about"]);
    return apiSuccess(updated, { message: "Career objective saved successfully" });
  } catch (error) {
    return handleApiError(error);
  }
}
