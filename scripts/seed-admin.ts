import { existsSync } from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db-core";
import { hashPassword, normalizeEmail } from "../src/lib/auth-crypto";
import { requireEnvKey } from "../src/lib/env";
import { AdminUser } from "../src/models";

function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envPath);
  }
}

export interface AdminSeedResult {
  status: "created" | "already_exists";
  email: string;
}

export async function runAdminSeed(params: {
  email: string;
  password: string;
  name?: string;
  repo?: {
    findByEmail: (email: string) => Promise<{ email: string } | null>;
    create: (doc: {
      email: string;
      passwordHash: string;
      name: string;
      role: "admin";
    }) => Promise<{ email: string }>;
  };
}): Promise<AdminSeedResult> {
  const email = normalizeEmail(params.email);
  const password = params.password;

  if (!email || !email.includes("@")) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }
  if (!password || password.length < 10) {
    throw new Error("ADMIN_PASSWORD must be at least 10 characters long.");
  }

  const repo = params.repo ?? {
    findByEmail: async (normalizedEmail: string) =>
      AdminUser.findOne({ email: normalizedEmail }).select("email").lean(),
    create: async (doc) => {
      const created = await AdminUser.create(doc);
      return { email: created.email };
    },
  };

  // Never overwrite an existing admin account's password unexpectedly
  const existing = await repo.findByEmail(email);
  if (existing) {
    return { status: "already_exists", email: existing.email };
  }

  const passwordHash = await hashPassword(password);
  const created = await repo.create({
    email,
    passwordHash,
    name: params.name?.trim() || "Adarsh Sharma",
    role: "admin",
  });

  return { status: "created", email: created.email };
}

async function main() {
  loadLocalEnv();

  const email = requireEnvKey("ADMIN_EMAIL");
  const password = requireEnvKey("ADMIN_PASSWORD");

  await connectDB();

  const result = await runAdminSeed({ email, password });
  if (result.status === "created") {
    console.log(`[seed:admin] Created admin account: ${result.email}`);
  } else {
    console.log(
      `[seed:admin] Admin account already exists (password preserved): ${result.email}`
    );
  }
}

// Run CLI entrypoint only when executed directly
const isDirectRun =
  typeof process.argv[1] === "string" &&
  path.resolve(process.argv[1]) === path.resolve(import.meta.filename ?? "");

if (isDirectRun) {
  main()
    .catch((err) => {
      console.error(
        "[seed:admin] Failed:",
        err instanceof Error ? err.message : "Unknown error"
      );
      process.exitCode = 1;
    })
    .finally(async () => {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    });
}
