import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import createTenantAdminWorkflow from "../../workflows/create-tenant-admin"

type RequestBody = {
  first_name: string
  last_name: string
  email: string
  tenant_id: string
}

export async function POST(
  req: AuthenticatedMedusaRequest<RequestBody>,
  res: MedusaResponse
) {
  console.log("🔍 POST /tenant-admin - Starting request");
  console.log("🔍 Request body:", JSON.stringify(req.body, null, 2));
  console.log("🔍 Auth context:", {
    actor_id: req.auth_context.actor_id,
    actor_type: req.auth_context.actor_type,
    auth_identity_id: req.auth_context.auth_identity_id,
    app_metadata: req.auth_context.app_metadata
  });

  try {
    // If `actor_id` is present, the request carries
    // authentication for an existing tenant admin
    if (req.auth_context.actor_id) {
      console.log("❌ Already authenticated as tenant admin");
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Request already authenticated as a tenant admin."
      )
    }

    console.log("🔍 Running createTenantAdminWorkflow...");
    const { result } = await createTenantAdminWorkflow(req.scope)
      .run({
        input: {
          tenantAdmin: req.body,
          authIdentityId: req.auth_context.auth_identity_id,
        },
      })

    console.log("✅ Tenant admin workflow completed:", result);
    res.status(200).json({ tenant_admin: result })
  } catch (error) {
    console.error("❌ POST /tenant-admin error:", error);
    console.error("❌ Error name:", error.name);
    console.error("❌ Error message:", error.message);
    console.error("❌ Error stack:", error.stack);

    return res.status(500).json({
      error: "Failed to register tenant admin",
      details: error.message,
      errorType: error.name
    });
  }
}