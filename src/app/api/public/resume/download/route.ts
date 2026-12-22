import { apiError, handleApiError } from "@/lib/api-response";
import {
  createSignedResumeDownloadUrl,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { ResumeAsset } from "@/models";

function safeFilename(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

function isDisallowedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "::1" ||
    lower === "[::1]" ||
    lower === "0.0.0.0" ||
    lower.endsWith(".local") ||
    /^10\./.test(lower) ||
    /^192\.168\./.test(lower) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(lower) ||
    /^169\.254\./.test(lower)
  );
}

export async function GET(request: Request) {
  try {
    await connectDB();

    const active = await ResumeAsset.findOne({ isActive: true }).lean();

    if (!active || !active.secureUrl) {
      return apiError("No active resume is currently available.", 404);
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(active.secureUrl);
      if (parsedUrl.protocol !== "https:" || isDisallowedHost(parsedUrl.hostname)) {
        return apiError("Resume file URL is invalid.", 502);
      }
    } catch {
      return apiError("Resume file URL is invalid.", 502);
    }

    // Cloudinary blocks public raw PDF delivery by default ("deny or ACL failure").
    // Use a short-lived server-side signed download URL for Cloudinary assets so
    // preview & download work reliably without loosening Cloudinary account ACLs.
    let upstream: Response;
    if (
      active.publicId &&
      isCloudinaryConfigured() &&
      parsedUrl.hostname === "res.cloudinary.com"
    ) {
      const signedUrl = createSignedResumeDownloadUrl(active.publicId);
      upstream = await fetch(signedUrl, { cache: "no-store" });
      if (!upstream.ok) {
        upstream = await fetch(parsedUrl.toString(), { cache: "no-store" });
      }
    } else {
      upstream = await fetch(parsedUrl.toString(), { cache: "no-store" });
    }

    if (!upstream.ok || !upstream.body) {
      return apiError("Unable to retrieve resume file at this time.", 502);
    }

    const reqUrl = new URL(request.url);
    const isInline = reqUrl.searchParams.get("inline") === "1";
    const filename = safeFilename(active.originalFilename || "Resume.pdf");

    // Increment counter only after upstream succeeds and not just an inline preview
    if (!isInline) {
      await ResumeAsset.findByIdAndUpdate(active._id, {
        $inc: { downloadCount: 1 },
      });
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${isInline ? "inline" : "attachment"}; filename="${filename}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
