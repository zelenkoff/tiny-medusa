import { useQuery, UseQueryOptions } from "@tanstack/react-query"

export interface TenantOrder {
  id: string
  status: string
  total: number
  currency_code: string
  created_at: string
  customer?: {
    id: string
    email: string
    first_name: string
    last_name: string
  }
  // Add more fields as needed
}

export interface TenantOrdersResponse {
  orders: TenantOrder[]
  context: {
    is_super_admin: boolean
    tenant_id: string
  }
}

interface UseTenantOrdersOptions {
  filters?: Record<string, any>
  queryOptions?: Omit<UseQueryOptions<TenantOrdersResponse>, 'queryKey' | 'queryFn'>
}

export const useTenantOrders = (options: UseTenantOrdersOptions = {}) => {
  const { filters = {}, queryOptions } = options

  return useQuery<TenantOrdersResponse>({
    queryKey: ["tenant", "orders", filters],
    queryFn: async () => {
      const searchParams = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value))
        }
      })

      const response = await fetch(`/tenant/orders?${searchParams}`, {
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Failed to fetch tenant orders")
      }

      return response.json()
    },
    ...queryOptions,
  })
}