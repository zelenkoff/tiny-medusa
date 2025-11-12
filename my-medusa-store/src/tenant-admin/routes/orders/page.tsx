import { defineRouteConfig } from "@medusajs/admin-sdk";
import {
  Badge,
  Container,
  Heading,
  Text,
  DataTable,
  useDataTable,
  createDataTableColumnHelper,
} from "@medusajs/ui";
import { SingleColumnLayout } from "../../layouts/single-column";
import { TenantGuard } from "../../components/TenantGuard";
import { useTenantOrders, TenantOrder } from "../../hooks/use-tenant-orders";
import { useTenantContext } from "../../hooks/use-tenant-context";

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getStatusBadgeVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case "completed":
      return "green";
    case "pending":
      return "orange";
    case "canceled":
    case "cancelled":
      return "red";
    default:
      return "grey";
  }
};

const columnHelper = createDataTableColumnHelper<TenantOrder>();

const TenantAdminOrders = () => {
  const { tenant_id } = useTenantContext();
  const { data, isLoading, error } = useTenantOrders();

  const columns = [
    columnHelper.accessor("id", {
      header: "Order",
      enableSorting: true,
      cell: ({ getValue }) => (
        <div className="flex flex-col">
          <Text className="font-medium">Order #{getValue().slice(-8)}</Text>
          <Text className="text-ui-fg-subtle text-sm">ID: {getValue()}</Text>
        </div>
      ),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: ({ getValue }) => (
        <Badge color={getStatusBadgeVariant(getValue())}>{getValue()}</Badge>
      ),
    }),
    columnHelper.accessor("total", {
      header: "Total",
      cell: ({ getValue }) => (
        <Text className="font-medium">
          ${((getValue() || 0) / 100).toFixed(2)}
        </Text>
      ),
    }),
    columnHelper.accessor("created_at", {
      header: "Created",
      cell: ({ getValue }) => (
        <Text className="text-ui-fg-subtle">{formatDate(getValue())}</Text>
      ),
    }),
  ];

  const table = useDataTable({
    columns,
    data: data?.orders || [],
    getRowId: (order) => order.id,
    rowCount: data?.orders?.length || 0,
    enableRowSelection: true,
  });

  return (
    <TenantGuard>
      <SingleColumnLayout>
        <Container>
          {error ? (
            <>
              <div className="flex flex-col items-center justify-center py-16 p-6">
                <Heading level="h3" className="text-ui-fg-muted">
                  Error Loading Orders
                </Heading>
                <Text className="text-ui-fg-subtle mt-2">{error.message}</Text>
              </div>
            </>
          ) : (
            <DataTable table={table}>
              <DataTable.Toolbar className="flex items-center justify-between px-6 py-4">
                <div>
                  <Heading level="h2">Orders</Heading>
                  <Text className="text-ui-fg-subtle mt-1" size="small">
                    Manage orders for your tenant{" "}
                    {tenant_id ? `(${tenant_id})` : ""}
                  </Text>
                </div>
                <div className="flex gap-2">
                  <DataTable.Search placeholder="Search orders..." />
                </div>
              </DataTable.Toolbar>
              <DataTable.Table />
              <DataTable.Pagination />
            </DataTable>
          )}

          {data?.context && (
            <div className="p-4 bg-ui-bg-subtle border-t">
              <Text className="text-ui-fg-subtle text-sm">
                Context:{" "}
                {data.context.is_super_admin ? "Super Admin" : "Tenant Admin"}•
                Tenant: {data.context.tenant_id}
              </Text>
            </div>
          )}
        </Container>
      </SingleColumnLayout>
    </TenantGuard>
  );
};

export const config = defineRouteConfig({
  label: "Orders",
});

export default TenantAdminOrders;
