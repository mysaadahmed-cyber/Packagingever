import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/data/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const settings = await getSiteSettings();

  return (
    <AdminShell
      brandName={settings?.brandName || "Packagingever"}
      userEmail={session.email}
    >
      {children}
    </AdminShell>
  );
}
