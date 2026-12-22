import { NextResponse } from "next/server";
import { ZodError } from "zod";

export interface ApiSuccessBody<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorBody {
  success: false;
  error: string;
  details?: Record<string, string[]>;
}

export function apiSuccess<T>(
  data: T,
  init?: { status?: number; message?: string; headers?: HeadersInit }
) {
  const body: ApiSuccessBody<T> = {
    success: true,
    data,
    ...(init?.message ? { message: init.message } : {}),
  };
  return NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: init?.headers,
  });
}

export function apiError(
  error: string,
  status: number = 400,
  details?: Record<string, string[]>,
  headers?: HeadersInit
) {
  const body: ApiErrorBody = {
    success: false,
    error,
    ...(details ? { details } : {}),
  };
  return NextResponse.json(body, { status, headers });
}

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new Error("INVALID_JSON");
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    const details: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const path = issue.path.join(".") || "root";
      if (!details[path]) details[path] = [];
      details[path].push(issue.message);
    }
    return apiError("Validation failed", 400, details);
  }

  if (error instanceof Error) {
    if (error.message === "INVALID_JSON") {
      return apiError("Invalid JSON request body", 400);
    }
    if (error.message === "UNAUTHORIZED") {
      return apiError("Authentication required", 401);
    }
    if (error.message === "FORBIDDEN") {
      return apiError("Access denied", 403);
    }
    if (error.message === "INVALID_ORIGIN") {
      return apiError("Invalid request origin", 403);
    }
    if (error.message.startsWith("Missing required environment variable:")) {
      return apiError("Service is not configured yet", 503);
    }
    if (error.message.startsWith("Database connection failed:")) {
      if (process.env.NODE_ENV === "development") {
        console.error("[DB Error]", error.message);
      }
      return apiError("Database service unavailable", 503);
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return apiError("Invalid request data", 400);
    }
    // MongoDB duplicate key error
    if ("code" in error && (error as { code?: number }).code === 11000) {
      return apiError("A record with this unique value already exists", 409);
    }
    if (process.env.NODE_ENV === "development") {
      console.error("[API Error]", error.message);
    }
  } else if (process.env.NODE_ENV === "development") {
    console.error("[API Error]", "Unknown error");
  }

  return apiError("Internal server error", 500);
}
