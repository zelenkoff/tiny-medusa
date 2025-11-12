import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";
import { DashboardLayout } from "@/components/DashboardLayout";

async function getCurrentUserServer() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ta_token")?.value;
  const tenantId = cookieStore.get("ta_tenant_id")?.value;

  if (!token || !tenantId) {
    redirect("/login");
  }

  const response = await fetch(
    `${env.MEDUSA_BACKEND_URL}/tenant-admin/me-as-user`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    redirect("/login");
  }

  const data = await response.json();
  return data.user;
}

export default async function DashboardLayoutPage({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUserServer();

  return <DashboardLayout user={user}>{children}</DashboardLayout>;
}
