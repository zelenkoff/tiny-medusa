import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  console.log("🔍 /admin/users/me called with actor_type:", req.auth_context.actor_type)

  // Handle tenant admin differently from regular users
  if (req.auth_context.actor_type === "tenant_admin") {
    // For tenant admin, return a user-like object with tenant context
    const response = {
      id: req.auth_context.actor_id,
      email: req.auth_context.app_metadata?.email || "tenant@admin.com",
      first_name: req.auth_context.app_metadata?.first_name || "Tenant",
      last_name: req.auth_context.app_metadata?.last_name || "Admin",
      role: "admin", // Make it look like a regular admin to the UI
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      // Add tenant-specific metadata
      tenant_id: req.auth_context.app_metadata?.tenant_admin_id,
      actor_type: "tenant_admin"
    }

    console.log("✅ Returning tenant admin user data:", response)
    return res.json({ user: response })
  }

  // For regular users (super admin), let the default MedusaJS route handle it
  // We should not override this for regular users - let it pass through
  console.log("🔍 Regular user detected, should use default route")

  // This route should not be reached by regular users if middleware is working correctly
  // If we get here, something is wrong with the setup
  return res.status(500).json({
    error: "Route configuration error",
    message: "Regular users should not reach this custom route"
  })
}