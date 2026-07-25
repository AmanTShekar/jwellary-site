import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth.config";
import { isAdmin } from "@/lib/auth";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  // If not logged in → admin login page
  if (!session?.user) redirect("/admin/login");

  // If logged in but not admin → forbidden
  if (!isAdmin((session.user as { role?: string }).role)) {
    redirect("/admin/login?error=forbidden");
  }

  return <>{children}</>;
}