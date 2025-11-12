import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { MetricCard } from "@/components/MetricCard";
import {
  CubeSolid,
  ShoppingCart,
  Users,
  CurrencyDollar,
} from "@medusajs/icons";

async function getDashboardMetricsServer() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ta_token")?.value;

  if (!token) {
    throw new Error("Unauthorized");
  }

  // Fetch counts in parallel
  const [productsRes, ordersRes, customersRes] = await Promise.all([
    fetch(`${env.MEDUSA_BACKEND_URL}/tenant/products?limit=1`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    fetch(`${env.MEDUSA_BACKEND_URL}/tenant/orders?limit=1`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    fetch(`${env.MEDUSA_BACKEND_URL}/tenant/customers?limit=1`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  ]);

  if (!productsRes.ok || !ordersRes.ok || !customersRes.ok) {
    throw new Error("Failed to fetch dashboard metrics");
  }

  const [productsData, ordersData, customersData] = await Promise.all([
    productsRes.json(),
    ordersRes.json(),
    customersRes.json(),
  ]);

  return {
    products: { count: productsData.count || 0 },
    orders: { count: ordersData.count || 0, totalRevenue: 0 }, // Simplified
    customers: { count: customersData.count || 0 },
  };
}

export default async function DashboardPage() {
  const metrics = await getDashboardMetricsServer();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome to your tenant dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Products"
          value={metrics.products.count}
          description="Total products in your store"
          icon={<CubeSolid className="h-4 w-4" />}
        />

        <MetricCard
          title="Orders"
          value={metrics.orders.count}
          description="Total orders placed"
          icon={<ShoppingCart className="h-4 w-4" />}
        />

        <MetricCard
          title="Revenue"
          value={`$${metrics.orders.totalRevenue.toFixed(2)}`}
          description="Total revenue generated"
          icon={<CurrencyDollar className="h-4 w-4" />}
        />

        <MetricCard
          title="Customers"
          value={metrics.customers.count}
          description="Total registered customers"
          icon={<Users className="h-4 w-4" />}
        />
      </div>

      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Recent Activity
        </h2>
        <p className="text-gray-600">
          Dashboard overview with key metrics. More detailed analytics coming
          soon.
        </p>
      </div>
    </div>
  );
}
