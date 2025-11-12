import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Text, Button, Input, Label, Alert } from "@medusajs/ui"
import { SingleColumnLayout } from "../../layouts/single-column"
import { Header } from "../../components/header"

const TenantAdminLogin = () => {
  const [formData, setFormData] = useState({
    email: "tenant1@admin.com",
    password: "010595"
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()

  // Check if user is already authenticated on component mount
  useEffect(() => {
    const token = localStorage.getItem("tenantAdminToken")
    if (token) {
      // User is already authenticated, redirect to dashboard
      navigate("/app/tenant-admin")
    }
  }, [navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/tenant-admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        // Store the token in localStorage for now
        localStorage.setItem("tenantAdminToken", data.token)
        localStorage.setItem("tenantId", data.tenant_id)
        localStorage.setItem("tenantAdminUser", JSON.stringify(data.user))

        // Navigate to tenant dashboard
        navigate("/app/tenant-admin")
      } else {
        setError(data.error || "Login failed")
      }
    } catch (error) {
      console.error("Login error:", error)
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-ui-bg-subtle">
      <div className="max-w-md w-full">
        <Container>
          <Header
            title="Tenant Admin Login"
            subtitle="Sign in to access your tenant dashboard"
          />

          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Enter your password"
                  required
                />
              </div>

              {error && (
                <Alert variant="error">
                  <Text size="small">{error}</Text>
                </Alert>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full"
                size="large"
              >
                {loading ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-ui-border-base">
              <Text size="small" className="text-ui-fg-muted text-center">
                Demo credentials: tenant1@admin.com / 010595
              </Text>
            </div>
          </div>
        </Container>
      </div>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Login",
})

export default TenantAdminLogin