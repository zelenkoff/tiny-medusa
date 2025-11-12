import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { DataTable } from "@/components/DataTable";

async function getProductsServer(limit: number = 50) {
  const cookieStore = await cookies();
  const token = cookieStore.get("ta_token")?.value;

  if (!token) {
    throw new Error("Unauthorized");
  }

  const response = await fetch(
    `${env.MEDUSA_BACKEND_URL}/tenant/products?limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch products: ${response.status}`);
  }

  const data = await response.json();
  return data;
}

export default async function ProductsPage() {
  const productsResponse = await getProductsServer(50);

  const columns = [
    {
      key: "title" as keyof Record<string, unknown>,
      header: "Title",
    },
    {
      key: "handle" as keyof Record<string, unknown>,
      header: "Handle",
    },
    {
      key: "status" as keyof Record<string, unknown>,
      header: "Status",
    },
    {
      key: "created_at" as keyof Record<string, unknown>,
      header: "Created",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <p className="text-gray-600">Manage your store&apos;s products</p>
      </div>

      <DataTable
        data={productsResponse.products}
        columns={columns}
        searchPlaceholder="Search products..."
      />
    </div>
  );
}
