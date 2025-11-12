import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { DataTable } from "@/components/DataTable";

async function getOrdersServer(limit: number = 50) {
  const cookieStore = await cookies();
  const token = cookieStore.get("ta_token")?.value;

  if (!token) {
    throw new Error("Unauthorized");
  }

  const response = await fetch(`${env.MEDUSA_BACKEND_URL}/tenant/orders?limit=${limit}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch orders: ${response.status}`);
  }

  const data = await response.json();
  return data;
}

export default async function OrdersPage() {
  const ordersResponse = await getOrdersServer(50);

  const columns = [
    {
      key: "display_id" as keyof Record<string, unknown>,
      header: "Order #",
    },
    {
      key: "status" as keyof Record<string, unknown>,
      header: "Status",
    },
    {
      key: "total" as keyof Record<string, unknown>,
      header: "Total",
    },
    {
      key: "created_at" as keyof Record<string, unknown>,
      header: "Created",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-600">View and manage customer orders</p>
      </div>

      <DataTable
        data={ordersResponse.orders}
        columns={columns}
        searchPlaceholder="Search orders..."
      />
    </div>
  );
}
