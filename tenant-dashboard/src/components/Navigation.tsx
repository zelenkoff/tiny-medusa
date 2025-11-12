"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { Button } from "@medusajs/ui";
import { House, ShoppingCart, Users, CubeSolid } from "@medusajs/icons";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: House },
  { name: "Products", href: "/dashboard/products", icon: CubeSolid },
  { name: "Orders", href: "/dashboard/orders", icon: ShoppingCart },
  { name: "Customers", href: "/dashboard/customers", icon: Users },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="bg-white border-r border-gray-200 px-4 py-6">
      <div className="space-y-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link key={item.name} href={item.href}>
              <Button
                variant={isActive ? "primary" : "transparent"}
                className={clsx(
                  "w-full justify-start",
                  isActive && "bg-gray-100 text-gray-900",
                  !isActive &&
                    "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                )}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.name}
              </Button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
