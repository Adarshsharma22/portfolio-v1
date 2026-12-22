import "server-only";
import type { Model } from "mongoose";
import { apiError, apiSuccess, handleApiError, parseJsonBody } from "./api-response";
import { recordAuditLog } from "./audit";
import { requireAdmin } from "./auth";
import { connectDB, isValidObjectId } from "./db";
import { revalidatePortfolioTags, type PortfolioCacheTagKey } from "./revalidate";
import { reorderSchema } from "@/validations/cms.schema";

export async function handleReorder(
  request: Request,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>,
  entityType: string,
  tags: PortfolioCacheTagKey[],
  paths: string[] = ["/"]
) {
  try {
    const admin = await requireAdmin(request);
    const raw = await parseJsonBody(request);
    const { ids } = reorderSchema.parse(raw);

    if (ids.some((id) => !isValidObjectId(id))) {
      return apiError("One or more item IDs are invalid", 400);
    }

    await connectDB();

    await model.bulkWrite(
      ids.map((id, index) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: { displayOrder: index } },
        },
      }))
    );

    await recordAuditLog({
      actorId: admin.id,
      action: "reorder",
      entityType,
      summary: `Reordered ${ids.length} ${entityType} items`,
    });

    revalidatePortfolioTags(tags, paths);
    return apiSuccess({ reordered: ids.length }, { message: "Order updated" });
  } catch (error) {
    return handleApiError(error);
  }
}
