import { Table } from "@medusajs/ui"

interface Column<T> {
  key: string
  header: string
  cell: (row: T) => React.ReactNode
  sortable?: boolean
}

interface TenantDataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  isLoading?: boolean
  emptyMessage?: string
}

export const TenantDataTable = <T extends { id?: string }>({
  data,
  columns,
  isLoading = false,
  emptyMessage = "No data found"
}: TenantDataTableProps<T>) => {
  if (isLoading) {
    return (
      <div className="border border-ui-border-base rounded-lg">
        <Table>
          <Table.Header>
            <Table.Row>
              {columns.map((column) => (
                <Table.HeaderCell key={column.key}>
                  {column.header}
                </Table.HeaderCell>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {Array.from({ length: 5 }).map((_, index) => (
              <Table.Row key={index}>
                {columns.map((column) => (
                  <Table.Cell key={column.key}>
                    <div className="h-5 bg-ui-bg-base-hover animate-pulse rounded w-20" />
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 border border-ui-border-base rounded-lg">
        <div className="text-ui-fg-muted">{emptyMessage}</div>
      </div>
    )
  }

  return (
    <div className="border border-ui-border-base rounded-lg">
      <Table>
        <Table.Header>
          <Table.Row>
            {columns.map((column) => (
              <Table.HeaderCell key={column.key}>
                {column.header}
              </Table.HeaderCell>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {data.map((row, index) => (
            <Table.Row key={row.id || index}>
              {columns.map((column) => (
                <Table.Cell key={column.key}>
                  {column.cell(row)}
                </Table.Cell>
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  )
}