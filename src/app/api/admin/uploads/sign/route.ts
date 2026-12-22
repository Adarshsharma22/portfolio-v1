import { apiError, apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import {
  createSignedUploadParams,
  isCloudinaryConfigured,
  validateUploadRequest,
} from "@/lib/cloudinary";
import { uploadSignSchema } from "@/validations/cms.schema";

export async function POST(request: Request) {
  try {
    await requireAdmin(request);

    if (!isCloudinaryConfigured()) {
      return apiError(
        "Cloudinary is not configured yet. Add CLOUDINARY_* keys to .env.local.",
        503
      );
    }

    const raw = await parseJsonBody(request);
    const parsed = uploadSignSchema.parse(raw);

    const check = validateUploadRequest(parsed);
    if (!check.ok) {
      return apiError(check.error, 400);
    }

    const signed = createSignedUploadParams({
      folder: parsed.folder,
      resourceType: check.resourceType,
    });

    return apiSuccess(signed);
  } catch (error) {
    return handleApiError(error);
  }
}
