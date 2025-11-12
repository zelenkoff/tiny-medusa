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
import { Header } from "../../components/header";
import { TenantGuard } from "../../components/TenantGuard";
import {
  useTenantProducts,
  TenantProduct,
} from "../../hooks/use-tenant-products";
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
    case "published":
      return "green";
    case "draft":
      return "orange";
    case "rejected":
      return "red";
    default:
      return "grey";
  }
};

const columnHelper = createDataTableColumnHelper<TenantProduct>();

const TenantAdminProducts = () => {
  const { tenant_id } = useTenantContext();
  const { data, isLoading, error } = useTenantProducts();

  const columns = [
    columnHelper.accessor("title", {
      header: "Product",
      enableSorting: true,
      cell: ({ getValue, row }) => (
        <div className="flex flex-col">
          <Text className="font-medium">{getValue()}</Text>
          <Text className="text-ui-fg-subtle text-sm">
            ID: {row.original.id}
          </Text>
        </div>
      ),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: ({ getValue }) => (
        <Badge color={getStatusBadgeVariant(getValue())}>{getValue()}</Badge>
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
    data: data?.products || [],
    getRowId: (product) => product.id,
    rowCount: data?.products?.length || 0,
    enableRowSelection: true,
  });

  return (
    <TenantGuard>
      <SingleColumnLayout>
        <Container>
          {error ? (
            <>
              <Header title="Products" subtitle="Error loading products" />
              <div className="flex flex-col items-center justify-center py-16 p-6">
                <Heading level="h3" className="text-ui-fg-muted">
                  Error Loading Products
                </Heading>
                <Text className="text-ui-fg-subtle mt-2">{error.message}</Text>
              </div>
            </>
          ) : (
            <DataTable table={table}>
              <DataTable.Toolbar className="flex items-center justify-between px-6 py-4">
                <div>
                  <Heading level="h2">Products</Heading>
                  <Text className="text-ui-fg-subtle mt-1" size="small">
                    Manage products for your tenant{" "}
                    {tenant_id ? `(${tenant_id})` : ""}
                  </Text>
                </div>
                <div className="flex gap-2">
                  <DataTable.Search placeholder="Search products..." />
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
  label: "Products",
});

export default TenantAdminProducts;
