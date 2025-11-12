import { TenantAdminUser } from "@/lib/types";
import { Header } from "./Header";
import { Navigation } from "./Navigation";

interface DashboardLayoutProps {
  user: TenantAdminUser;
  children: React.ReactNode;
}

export function DashboardLayout({ user, children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />
      <div className="flex">
        <div className="w-64 min-h-screen">
          <Navigation />
        </div>
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
