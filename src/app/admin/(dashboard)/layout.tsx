import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { LoadingIndicator } from "@/components/ui";
import { getAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ContactMessage } from "@/models";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Admin CMS",
  robots: { index: false, follow: false },
};

// Auth-gated admin layout legitimately redirects unauthenticated requests to /admin/login.
// Opt out of Next.js 16 instant-navigation shell validation for this dynamic segment.
export const instant = false;

async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  await io();
  let session = null;
  try {
    session = await getAdminSession();
  } catch {
    session = null;
  }

  if (!session) {
    redirect("/admin/login");
  }

  let unreadMessages = 0;
  try {
    await connectDB();
    unreadMessages = await ContactMessage.countDocuments({ status: "unread" });
  } catch {
    unreadMessages = 0;
  }

  return (
    <AdminShell
      admin={{ name: session.name, email: session.email }}
      unreadMessages={unreadMessages}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas">
          <LoadingIndicator label="Loading Admin CMS..." />
        </div>
      }
    >
      <ProtectedAdminLayout>{children}</ProtectedAdminLayout>
    </Suspense>
  );
}
