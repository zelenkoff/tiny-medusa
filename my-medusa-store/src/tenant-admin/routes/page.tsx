import { defineRouteConfig } from "@medusajs/admin-sdk";
import { Container, Heading, Text } from "@medusajs/ui";
import { SingleColumnLayout } from "../layouts/single-column";
import { Header } from "../components/header";
import { TenantGuard } from "../components/TenantGuard";
import { TenantMetricsCard } from "../components/TenantMetricsCard";
import { useTenantContext } from "../hooks/use-tenant-context";
import { useTenantProducts } from "../hooks/use-tenant-products";
import { useTenantOrders } from "../hooks/use-tenant-orders";
import { useTenantCustomers } from "../hooks/use-tenant-customers";

const TenantAdminDashboard = () => {
  const { tenant_id } = useTenantContext();

  const { data: productsData, isLoading: productsLoading } = useTenantProducts({
    queryOptions: {
      staleTime: 30000, // 30 seconds
    },
  });

  const { data: ordersData, isLoading: ordersLoading } = useTenantOrders({
    queryOptions: {
      staleTime: 30000,
    },
  });

  const { data: customersData, isLoading: customersLoading } =
    useTenantCustomers({
      queryOptions: {
        staleTime: 30000,
      },
    });

  const totalProducts = productsData?.products?.length || 0;
  const totalOrders = ordersData?.orders?.length || 0;
  const totalCustomers = customersData?.customers?.length || 0;

  const totalRevenue =
    ordersData?.orders?.reduce((sum, order) => {
      return sum + (order.total || 0);
    }, 0) || 0;

  return (
    <TenantGuard>
      <SingleColumnLayout>
        <Container>
          <Header
            title="Tenant Admin Dashboard"
            subtitle={`Welcome to your tenant admin dashboard ${
              tenant_id ? `(Tenant: ${tenant_id})` : ""
            }`}
          />

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <TenantMetricsCard
                title="Products"
                value={totalProducts}
                subtitle="Total products in your tenant"
                isLoading={productsLoading}
              />

              <TenantMetricsCard
                title="Orders"
                value={totalOrders}
                subtitle="Total orders received"
                isLoading={ordersLoading}
              />

              <TenantMetricsCard
                title="Customers"
                value={totalCustomers}
                subtitle="Total customers"
                isLoading={customersLoading}
              />

              <TenantMetricsCard
                title="Revenue"
                value={`$${(totalRevenue / 100).toFixed(2)}`}
                subtitle="Total revenue earned"
                isLoading={ordersLoading}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Container className="p-4">
                <Heading level="h3" className="mb-4">
                  Recent Products
                </Heading>
                {productsLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-4 bg-ui-bg-base-hover animate-pulse rounded"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(productsData?.products || [])
                      .slice(0, 5)
                      .map((product) => (
                        <div
                          key={product.id}
                          className="flex justify-between items-center py-2"
                        >
                          <Text>{product.title}</Text>
                          <Text className="text-ui-fg-subtle capitalize text-sm">
                            {product.status}
                          </Text>
                        </div>
                      ))}
                    {totalProducts === 0 && (
                      <Text className="text-ui-fg-muted">
                        No products found
                      </Text>
                    )}
                  </div>
                )}
              </Container>

              <Container className="p-4">
                <Heading level="h3" className="mb-4">
                  Recent Orders
                </Heading>
                {ordersLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-4 bg-ui-bg-base-hover animate-pulse rounded"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(ordersData?.orders || []).slice(0, 5).map((order) => (
                      <div
                        key={order.id}
                        className="flex justify-between items-center py-2"
                      >
                        <Text>Order #{order.id.slice(-8)}</Text>
                        <Text className="text-ui-fg-subtle capitalize text-sm">
                          ${(order.total / 100).toFixed(2)}
                        </Text>
                      </div>
                    ))}
                    {totalOrders === 0 && (
                      <Text className="text-ui-fg-muted">No orders found</Text>
                    )}
                  </div>
                )}
              </Container>
            </div>
          </div>
        </Container>
      </SingleColumnLayout>
    </TenantGuard>
  );
};

export const config = defineRouteConfig({
  label: "Tenant Admin",
  icon: "🏢",
});

export default TenantAdminDashboard;
