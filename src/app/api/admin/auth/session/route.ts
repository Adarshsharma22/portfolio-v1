import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return apiError("Authentication required", 401);
    }

    return apiSuccess({
      authenticated: true,
      admin: {
        id: session.id,
        email: session.email,
        name: session.name,
        role: session.role,
      },
      expiresAt: session.expiresAt,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
