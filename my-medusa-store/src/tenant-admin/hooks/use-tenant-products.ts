import { useQuery, UseQueryOptions } from "@tanstack/react-query"

export interface TenantProduct {
  id: string
  title: string
  status: string
  created_at: string
  // Add more fields as needed
}

export interface TenantProductsResponse {
  products: TenantProduct[]
  context: {
    is_super_admin: boolean
    tenant_id: string
  }
}

interface UseTenantProductsOptions {
  filters?: Record<string, any>
  queryOptions?: Omit<UseQueryOptions<TenantProductsResponse>, 'queryKey' | 'queryFn'>
}

export const useTenantProducts = (options: UseTenantProductsOptions = {}) => {
  const { filters = {}, queryOptions } = options

  return useQuery<TenantProductsResponse>({
    queryKey: ["tenant", "products", filters],
    queryFn: async () => {
      const searchParams = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value))
        }
      })

      const response = await fetch(`/tenant/products?${searchParams}`, {
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Failed to fetch tenant products")
      }

      return response.json()
    },
    ...queryOptions,
  })
}