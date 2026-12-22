import { apiSuccess, handleApiError } from "@/lib/api-response";
import { assertSameOrigin, revokeCurrentSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await revokeCurrentSession();
    return apiSuccess({ signedOut: true }, { message: "Signed out successfully" });
  } catch (error) {
    return handleApiError(error);
  }
}
