"use client";

import { useRouter } from "next/navigation";
import { Button } from "@medusajs/ui";
import { ArrowRight } from "@medusajs/icons";
import { TenantAdminUser } from "@/lib/types";

interface HeaderProps {
  user: TenantAdminUser;
}

export function Header({ user }: HeaderProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", {
        method: "POST",
      });
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      // Force redirect anyway
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <header className="border-b border-gray-200 bg-white px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold text-gray-900">
            Tenant Dashboard
          </h1>
          <span className="text-sm text-gray-500">
            Tenant: {user.tenant_id}
          </span>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">
              {user.first_name} {user.last_name}
            </p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
          <Button
            variant="secondary"
            size="small"
            onClick={handleLogout}
            className="flex items-center space-x-2"
          >
            <ArrowRight className="h-4 w-4 rotate-180" />
            <span>Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
