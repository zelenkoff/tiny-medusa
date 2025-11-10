import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const tenantId = req.auth_context.app_metadata?.tenant_admin_id;

  if (!tenantId) {
    throw new Error("Tenant ID not found in auth metadata");
  }

  res.status(200).json({
    tenant_id: tenantId,
    actor_type: req.auth_context.actor_type,
    auth_identity_id: req.auth_context.auth_identity_id,
  });
}
