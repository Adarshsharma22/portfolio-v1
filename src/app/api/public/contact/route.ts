import { apiError, apiSuccess, handleApiError, parseJsonBody } from "@/lib/api-response";
import { extractClientIp, hashIdentifier } from "@/lib/auth-crypto";
import { SINGLETON_KEY } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { sendContactEmailNotification } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { ContactMessage, SiteSettings } from "@/models";
import { contactFormSchema } from "@/validations/contact.schema";

const CONTACT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const CONTACT_IP_LIMIT = 5;

export async function POST(request: Request) {
  try {
    const rawBody = await parseJsonBody(request);
    const parsed = contactFormSchema.parse(rawBody);

    // Honeypot anti-spam: silently return 201 without storing bots
    if (parsed.website && parsed.website.length > 0) {
      return apiSuccess(
        { saved: false, emailNotificationStatus: "skipped" as const },
        { status: 201, message: "Thank you for reaching out." }
      );
    }

    const ipHash = hashIdentifier(extractClientIp(request.headers));
    const rate = checkRateLimit(`contact:ip:${ipHash}`, {
      limit: CONTACT_IP_LIMIT,
      windowMs: CONTACT_WINDOW_MS,
    });
    if (!rate.allowed) {
      return apiError(
        "Too many messages sent recently. Please try again later.",
        429,
        undefined,
        { "Retry-After": String(rate.retryAfterSeconds) }
      );
    }

    await connectDB();

    const settings = await SiteSettings.findOne({ key: SINGLETON_KEY })
      .select("contactFormEnabled")
      .lean();
    if (settings && settings.contactFormEnabled === false) {
      return apiError("The contact form is currently disabled.", 403);
    }

    // ALWAYS persist to MongoDB FIRST before attempting email notification
    const created = await ContactMessage.create({
      name: parsed.name,
      email: parsed.email,
      subject: parsed.subject,
      message: parsed.message,
      status: "unread",
      adminNotes: "",
      ipHash,
      emailNotificationStatus: "pending",
      emailNotificationError: "",
    });

    // Best-effort configurable email notification (never loses the saved message!)
    const emailResult = await sendContactEmailNotification({
      name: parsed.name,
      email: parsed.email,
      subject: parsed.subject,
      message: parsed.message,
      submittedAt: created.createdAt,
    });

    await ContactMessage.findByIdAndUpdate(created._id, {
      emailNotificationStatus: emailResult.status,
      emailNotificationError: emailResult.error.slice(0, 500),
    });

    return apiSuccess(
      {
        id: String(created._id),
        saved: true,
        emailNotificationStatus: emailResult.status,
      },
      {
        status: 201,
        message: "Your message has been received and saved successfully.",
      }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
