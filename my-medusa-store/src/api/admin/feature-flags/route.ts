import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  console.log("🔍 /admin/feature-flags called with actor_type:", req.auth_context.actor_type)

  // Return minimal feature flags for tenant admins
  const featureFlags = {
    // Disable features that tenant admins shouldn't access
    workflows: false,
    product_categories: true,
    sales_channels: true,
    inventory: true,
    // Add any other flags as needed
  }

  console.log("✅ Returning feature flags:", featureFlags)
  return res.json({ feature_flags: featureFlags })
}