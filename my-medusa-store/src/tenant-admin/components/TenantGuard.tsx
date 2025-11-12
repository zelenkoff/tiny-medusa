import { PropsWithChildren, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Container, Heading, Button } from "@medusajs/ui"
import { useTenantContext } from "../hooks/use-tenant-context"

interface TenantGuardProps {
  fallback?: React.ReactNode
}

export const TenantGuard = ({
  children,
  fallback
}: PropsWithChildren<TenantGuardProps>) => {
  const { tenant_id, isLoading, error } = useTenantContext()
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user has no token and redirect to login
    const token = localStorage.getItem("tenantAdminToken")
    if (!token && !isLoading) {
      window.location.href = "/tenant-admin-app"
      return
    }

    // If there's an authentication error, redirect to login
    if (error && error.message.includes("No authentication token")) {
      window.location.href = "/tenant-admin-app"
      return
    }
  }, [error, isLoading, navigate])

  if (isLoading) {
    return (
      <Container className="flex items-center justify-center py-16">
        <div className="text-ui-fg-muted">Loading...</div>
      </Container>
    )
  }

  if (error && !error.message.includes("No authentication token")) {
    return (
      fallback || (
        <Container className="flex flex-col items-center justify-center py-16">
          <Heading level="h2" className="text-ui-fg-muted">
            Access Denied
          </Heading>
          <p className="text-ui-fg-subtle mt-2 mb-4">
            Authentication failed. Please try logging in again.
          </p>
          <Button onClick={() => window.location.href = "/tenant-admin-app"}>
            Go to Login
          </Button>
        </Container>
      )
    )
  }

  if (!tenant_id && !isLoading) {
    return (
      fallback || (
        <Container className="flex flex-col items-center justify-center py-16">
          <Heading level="h2" className="text-ui-fg-muted">
            No Tenant Access
          </Heading>
          <p className="text-ui-fg-subtle mt-2 mb-4">
            No tenant associated with your account.
          </p>
          <Button onClick={() => window.location.href = "/tenant-admin-app"}>
            Go to Login
          </Button>
        </Container>
      )
    )
  }

  return <>{children}</>
}