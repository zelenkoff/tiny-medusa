import { useQuery } from "@tanstack/react-query"

export interface TenantContext {
  tenant_id: string
  actor_type: string
  auth_identity_id: string
  isLoading: boolean
  error: Error | null
}

export const useTenantContext = (): TenantContext => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["tenant-admin", "me"],
    queryFn: async () => {
      const token = localStorage.getItem("tenantAdminToken")

      if (!token) {
        throw new Error("No authentication token found")
      }

      const response = await fetch("/tenant-admin/me", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        // Clear invalid token
        localStorage.removeItem("tenantAdminToken")
        localStorage.removeItem("tenantId")
        localStorage.removeItem("tenantAdminUser")
        throw new Error("Failed to fetch tenant admin context")
      }

      return response.json()
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  return {
    tenant_id: data?.tenant_id || localStorage.getItem("tenantId") || "",
    actor_type: data?.actor_type || "",
    auth_identity_id: data?.auth_identity_id || "",
    isLoading,
    error: error as Error | null,
  }
}