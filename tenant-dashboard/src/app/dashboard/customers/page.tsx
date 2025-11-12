import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { DataTable } from "@/components/DataTable";

async function getCustomersServer(limit: number = 50) {
  const cookieStore = await cookies();
  const token = cookieStore.get("ta_token")?.value;

  if (!token) {
    throw new Error("Unauthorized");
  }

  const response = await fetch(
    `${env.MEDUSA_BACKEND_URL}/tenant/customers?limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch customers: ${response.status}`);
  }

  const data = await response.json();
  return data;
}

export default async function CustomersPage() {
  const customersResponse = await getCustomersServer(50);

  const columns = [
    {
      key: "email" as keyof Record<string, unknown>,
      header: "Email",
    },
    {
      key: "first_name" as keyof Record<string, unknown>,
      header: "First Name",
    },
    {
      key: "last_name" as keyof Record<string, unknown>,
      header: "Last Name",
    },
    {
      key: "created_at" as keyof Record<string, unknown>,
      header: "Joined",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="text-gray-600">Manage your store&apos;s customers</p>
      </div>

      <DataTable
        data={customersResponse.customers}
        columns={columns}
        searchPlaceholder="Search customers..."
      />
    </div>
  );
}
