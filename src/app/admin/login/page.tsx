import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { LoadingIndicator } from "@/components/ui";
import { getAdminSession } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

// Login page redirects authenticated admins to /admin.
export const instant = false;

async function LoginGate() {
  await io();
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
        <div className="flex min-h-screen items-center justify-center bg-canvas">
          <LoadingIndicator label="Checking session..." />
        </div>
      }
    >
      <LoginGate />
    </Suspense>
  );
}
