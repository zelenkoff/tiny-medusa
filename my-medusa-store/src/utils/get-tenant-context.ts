import type { AuthenticatedMedusaRequest } from "@medusajs/framework/http";

export interface TenantContext {
  isSuperAdmin: boolean;
  tenantId: string | null;
  actorType: string;
}

export function getTenantContext(
  req: AuthenticatedMedusaRequest
): TenantContext {
  console.log("🔍 getTenantContext called with auth_context:", {
    actor_type: req.auth_context.actor_type,
    actor_id: req.auth_context.actor_id,
    auth_identity_id: req.auth_context.auth_identity_id,
    app_metadata: req.auth_context.app_metadata,
  });

  const actorType = req.auth_context.actor_type;

  if (actorType === "user") {
    console.log("✅ Super admin context detected");
    // Super admin - no filtering needed
    return {
      isSuperAdmin: true,
      tenantId: null,
      actorType: "user",
    };
  }

  if (actorType === "tenant_admin") {
    console.log("🔍 Tenant admin context detected");
    const tenantId = req.auth_context.app_metadata?.tenant_admin_id;
    console.log("🔍 Tenant ID from metadata:", tenantId);

    if (!tenantId) {
      console.error("❌ No tenant ID found in auth metadata for tenant admin");
      throw new Error("Tenant ID not found in auth metadata for tenant admin");
    }

    const context = {
      isSuperAdmin: false,
      tenantId,
      actorType: "tenant_admin",
    };
    console.log("✅ Tenant admin context:", context);
    return context;
  }

  console.error("❌ Unknown actor type:", actorType);
  throw new Error(`Unknown actor type: ${actorType}`);
}
