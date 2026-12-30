import { apiError, apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { assertSameOrigin, createAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AdminUser } from "@/models";
import { getLoginClientIp, verifyAdminCredentials } from "@/services/auth.service";
import { adminLoginSchema } from "@/validations/auth.schema";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);

    // Start DB connection in parallel with JSON parsing/validation to eliminate cold-start wait
    const dbPromise = connectDB();
    const rawBody = await parseJsonBody(request);
    const { email, password } = adminLoginSchema.parse(rawBody);

    await dbPromise;

    const verification = await verifyAdminCredentials({
      email,
      password,
      clientIp: getLoginClientIp(request),
      findUserByEmail: async (normalizedEmail) => {
        const doc = await AdminUser.findOne({ email: normalizedEmail })
          .select("+passwordHash email name role")
          .lean();
        if (!doc) return null;
        return {
          id: String(doc._id),
          email: doc.email,
          name: doc.name,
          role: doc.role,
          passwordHash: doc.passwordHash,
        };
      },
    });

    if (!verification.ok) {
      if (verification.reason === "rate_limited") {
        return apiError(
          verification.message,
          429,
          undefined,
          verification.retryAfterSeconds
            ? { "Retry-After": String(verification.retryAfterSeconds) }
            : undefined
        );
      }
      return apiError(verification.message, 401);
    }

    const { expiresAt } = await createAdminSession(verification.user.id, request);

    return apiSuccess(
      {
        admin: verification.user,
        expiresAt: expiresAt.toISOString(),
      },
      { message: "Signed in successfully" }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
