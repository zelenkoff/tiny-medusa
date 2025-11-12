import { useQuery, UseQueryOptions } from "@tanstack/react-query"

export interface TenantCustomer {
  id: string
  email: string
  first_name: string
  last_name: string
  has_account: boolean
  created_at: string
  // Add more fields as needed
}

export interface TenantCustomersResponse {
  customers: TenantCustomer[]
  context: {
    is_super_admin: boolean
    tenant_id: string
  }
}

interface UseTenantCustomersOptions {
  filters?: Record<string, any>
  queryOptions?: Omit<UseQueryOptions<TenantCustomersResponse>, 'queryKey' | 'queryFn'>
}

export const useTenantCustomers = (options: UseTenantCustomersOptions = {}) => {
  const { filters = {}, queryOptions } = options

  return useQuery<TenantCustomersResponse>({
    queryKey: ["tenant", "customers", filters],
    queryFn: async () => {
      const searchParams = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value))
        }
      })

      const response = await fetch(`/tenant/customers?${searchParams}`, {
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Failed to fetch tenant customers")
      }

      return response.json()
    },
    ...queryOptions,
  })
}