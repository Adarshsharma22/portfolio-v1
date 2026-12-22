"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { Button, useToast } from "@/components/ui";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  MAX_RESUME_BYTES,
} from "@/lib/constants";
import { adminFetch } from "./admin-api";

export interface UploadedAssetResult {
  publicId: string;
  secureUrl: string;
  width?: number;
  height?: number;
  bytes: number;
  originalFilename: string;
}

interface SignedPayload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: "image" | "raw";
  uploadUrl: string;
}

interface CloudinaryUploaderProps {
  folder: "profile" | "projects" | "og" | "resume";
  label: string;
  onUploaded: (result: UploadedAssetResult) => void;
  accept?: string;
  className?: string;
}

export function CloudinaryUploader({
  folder,
  label,
  onUploaded,
  accept,
  className,
}: CloudinaryUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { pushToast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const isPdf = folder === "resume";
  const maxBytes = isPdf ? MAX_RESUME_BYTES : MAX_IMAGE_BYTES;

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError("");

    // Client-side MIME & size validation
    if (isPdf) {
      if (file.type !== "application/pdf") {
        setError("Please select a PDF file.");
        return;
      }
    } else if (
      !(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)
    ) {
      setError("Allowed formats: JPEG, PNG, WebP, or AVIF.");
      return;
    }

    if (file.size <= 0 || file.size > maxBytes) {
      setError(`File must be ${maxBytes / (1024 * 1024)} MB or smaller.`);
      return;
    }

    setUploading(true);
    try {
      const signRes = await adminFetch<SignedPayload>("/api/admin/uploads/sign", {
        method: "POST",
        body: JSON.stringify({
          folder,
          mimeType: file.type,
          fileSizeBytes: file.size,
        }),
      });

      if (!signRes.ok || !signRes.data) {
        const msg = signRes.error || "Unable to authorize upload.";
        setError(msg);
        pushToast(msg, "error");
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signRes.data.apiKey);
      formData.append("timestamp", String(signRes.data.timestamp));
      formData.append("signature", signRes.data.signature);
      formData.append("folder", signRes.data.folder);

      const uploadRes = await fetch(signRes.data.uploadUrl, {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        let detail = "";
        try {
          const errJson = (await uploadRes.json()) as {
            error?: { message?: string };
          };
          detail = errJson?.error?.message?.trim() ?? "";
        } catch {
          detail = "";
        }
        const msg = detail
          ? `Cloudinary upload failed (${uploadRes.status}): ${detail}`
          : `Cloudinary upload failed (${uploadRes.status}).`;
        setError(msg);
        pushToast(msg, "error");
        return;
      }

      const asset = (await uploadRes.json()) as {
        public_id: string;
        secure_url: string;
        width?: number;
        height?: number;
        bytes: number;
      };

      onUploaded({
        publicId: asset.public_id,
        secureUrl: asset.secure_url,
        width: asset.width,
        height: asset.height,
        bytes: asset.bytes,
        originalFilename: file.name,
      });

      pushToast("File uploaded to Cloudinary", "success");
    } catch {
      setError("Upload failed due to a network error.");
      pushToast("Upload failed", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept={accept ?? (isPdf ? "application/pdf" : "image/jpeg,image/png,image/webp,image/avif")}
        className="hidden"
        onChange={(e) => handleFileChange(e.target.files?.[0])}
      />
      <Button
        type="button"
        variant="secondary"
        size="sm"
        loading={uploading}
        onClick={() => inputRef.current?.click()}
      >
        <UploadCloud className="h-4 w-4" aria-hidden="true" />
        <span>{uploading ? "Uploading..." : label}</span>
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-xs text-fg-primary flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-status-danger shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
