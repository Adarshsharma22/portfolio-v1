import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { PageLoader } from "@/components/ui";
import { getAdminSession } from "@/lib/auth";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

// Login page redirects authenticated admins to /admin.
export const instant = false;

async function LoginGate() {
  await io();

  // Warm MongoDB Atlas connection in the background while the user types credentials
  if (isMongoConfigured()) {
    void connectDB().catch(() => {});
  }

  let session = null;
  try {
    session = await getAdminSession();
  } catch {
    session = null;
  }

  if (session) {
    redirect("/admin");
  }

  return <LoginForm />;
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <PageLoader
          title="Portfolio CMS"
          subtitle="Admin Access"
          label="Checking session"
        />
      }
    >
      <LoginGate />
    </Suspense>
  );
}
