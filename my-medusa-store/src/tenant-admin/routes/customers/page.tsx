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
import {
  useTenantCustomers,
  TenantCustomer,
} from "../../hooks/use-tenant-customers";
import { useTenantContext } from "../../hooks/use-tenant-context";

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const columnHelper = createDataTableColumnHelper<TenantCustomer>();

const TenantAdminCustomers = () => {
  const { tenant_id } = useTenantContext();
  const { data, isLoading, error } = useTenantCustomers();

  const columns = [
    columnHelper.accessor("email", {
      header: "Customer",
      enableSorting: true,
      cell: ({ row }) => (
        <div className="flex flex-col">
          <Text className="font-medium">
            {row.original.first_name} {row.original.last_name}
          </Text>
          <Text className="text-ui-fg-subtle text-sm">
            {row.original.email}
          </Text>
        </div>
      ),
    }),
    columnHelper.accessor("has_account", {
      header: "Account",
      cell: ({ getValue }) => (
        <Badge color={getValue() ? "green" : "grey"}>
          {getValue() ? "Registered" : "Guest"}
        </Badge>
      ),
    }),
    columnHelper.accessor("created_at", {
      header: "Joined",
      cell: ({ getValue }) => (
        <Text className="text-ui-fg-subtle">{formatDate(getValue())}</Text>
      ),
    }),
  ];

  const table = useDataTable({
    columns,
    data: data?.customers || [],
    getRowId: (customer) => customer.id,
    rowCount: data?.customers?.length || 0,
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
                  Error Loading Customers
                </Heading>
                <Text className="text-ui-fg-subtle mt-2">{error.message}</Text>
              </div>
            </>
          ) : (
            <DataTable table={table}>
              <DataTable.Toolbar className="flex items-center justify-between px-6 py-4">
                <div>
                  <Heading level="h2">Customers</Heading>
                  <Text className="text-ui-fg-subtle mt-1" size="small">
                    Manage customers for your tenant{" "}
                    {tenant_id ? `(${tenant_id})` : ""}
                  </Text>
                </div>
                <div className="flex gap-2">
                  <DataTable.Search placeholder="Search customers..." />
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
  label: "Customers",
});

export default TenantAdminCustomers;
