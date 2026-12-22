import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ContactMessage } from "@/models";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    await connectDB();

    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
    const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(url.searchParams.get("limit") ?? "15", 10) || 15)
    );

    const filter: Record<string, unknown> = {};
    if (status && ["unread", "read", "replied", "archived"].includes(status)) {
      filter.status = status;
    }
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ name: rx }, { email: rx }, { subject: rx }, { message: rx }];
    }

    const [items, total, unreadCount] = await Promise.all([
      ContactMessage.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select("-ipHash")
        .lean(),
      ContactMessage.countDocuments(filter),
      ContactMessage.countDocuments({ status: "unread" }),
    ]);

    return apiSuccess({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      unreadCount,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
