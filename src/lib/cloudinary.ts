import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { getServerEnv } from "./env";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  MAX_RESUME_BYTES,
} from "./constants";

export type UploadFolderKey = "profile" | "projects" | "og" | "resume";

const FOLDER_MAP: Record<UploadFolderKey, string> = {
  profile: "portfolio/profile",
  projects: "portfolio/projects",
  og: "portfolio/og",
  resume: "portfolio/resume",
};

export function isCloudinaryConfigured(): boolean {
  const env = getServerEnv();
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  const env = getServerEnv();
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new Error("Missing required environment variable: CLOUDINARY_*");
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return env;
}

export function validateUploadRequest(params: {
  folder: UploadFolderKey;
  mimeType: string;
  fileSizeBytes: number;
}): { ok: true; resourceType: "image" | "raw" } | { ok: false; error: string } {
  if (params.folder === "resume") {
    if (params.mimeType !== "application/pdf") {
      return { ok: false, error: "Resume upload must be a PDF file." };
    }
    if (params.fileSizeBytes <= 0 || params.fileSizeBytes > MAX_RESUME_BYTES) {
      return {
        ok: false,
        error: `Resume PDF must be between 1 byte and ${MAX_RESUME_BYTES / (1024 * 1024)} MB.`,
      };
    }
    return { ok: true, resourceType: "raw" };
  }

  const allowed = ALLOWED_IMAGE_MIME_TYPES as readonly string[];
  if (!allowed.includes(params.mimeType)) {
    return {
      ok: false,
      error: "Only JPEG, PNG, WebP, or AVIF images are allowed.",
    };
  }
  if (params.fileSizeBytes <= 0 || params.fileSizeBytes > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: `Image must be between 1 byte and ${MAX_IMAGE_BYTES / (1024 * 1024)} MB.`,
    };
  }
  return { ok: true, resourceType: "image" };
}

export interface SignedUploadPayload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: "image" | "raw";
  uploadUrl: string;
}

export function createSignedUploadParams(params: {
  folder: UploadFolderKey;
  resourceType: "image" | "raw";
}): SignedUploadPayload {
  const env = configureCloudinary();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = FOLDER_MAP[params.folder];

  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    env.CLOUDINARY_API_SECRET!
  );

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME!,
    apiKey: env.CLOUDINARY_API_KEY!,
    timestamp,
    signature,
    folder,
    resourceType: params.resourceType,
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${params.resourceType}/upload`,
  };
}

export function createSignedResumeDownloadUrl(
  publicId: string,
  expiresInSeconds = 300
): string {
  configureCloudinary();
  return cloudinary.utils.private_download_url(publicId, "", {
    resource_type: "raw",
    type: "upload",
    expires_at: Math.floor(Date.now() / 1000) + expiresInSeconds,
  });
}

export async function destroyCloudinaryAsset(
  publicId: string,
  resourceType: "image" | "raw" = "image"
): Promise<boolean> {
  if (!publicId || !isCloudinaryConfigured()) return false;
  try {
    configureCloudinary();
    const res = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });
    return res.result === "ok" || res.result === "not found";
  } catch (err) {
    console.error(
      "[Cloudinary destroy] Failed:",
      err instanceof Error ? err.message : "Unknown error"
    );
    return false;
  }
}
