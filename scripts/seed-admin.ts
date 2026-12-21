import { existsSync } from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db";
import { hashPassword } from "../src/lib/auth-crypto";
import { requireEnvKey } from "../src/lib/env";
import { AdminUser } from "../src/models";

function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envPath);
  }
}

async function seedAdmin() {
  loadLocalEnv();

  const email = requireEnvKey("ADMIN_EMAIL").toLowerCase().trim();
  const password = requireEnvKey("ADMIN_PASSWORD");

  if (password.length < 10) {
    throw new Error("ADMIN_PASSWORD must be at least 10 characters long.");
  }

  await connectDB();

  const passwordHash = await hashPassword(password);
  const result = await AdminUser.findOneAndUpdate(
    { email },
    {
      $set: {
        email,
        passwordHash,
        name: "Adarsh Sharma",
        role: "admin",
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`[seed:admin] Admin account ready: ${result.email}`);
}

seedAdmin()
  .catch((err) => {
    console.error("[seed:admin] Failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
