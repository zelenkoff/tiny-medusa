import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { getTenantContext } from "../../../utils/get-tenant-context";
import TenantModuleService from "../../../modules/tenant/service";

type CreateTenantBody = {
  name: string;
  status?: string;
  metadata?: Record<string, any>;
};

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  console.log("🔍 GET /admin/custom/tenants - Starting request");

  try {
    const { isSuperAdmin } = getTenantContext(req);
    console.log("🔍 Tenant context - isSuperAdmin:", isSuperAdmin);

    // Only super admins can list all tenants
    if (!isSuperAdmin) {
      console.log("❌ Access denied - not super admin");
      return res.status(403).json({
        error: "Only super admins can list tenants",
      });
    }

    console.log("🔍 Resolving tenant service from container...");
    const tenantService: TenantModuleService = req.scope.resolve("tenant");
    console.log("✅ Tenant service resolved:", !!tenantService);
    console.log(
      "🔍 Service methods:",
      Object.getOwnPropertyNames(Object.getPrototypeOf(tenantService))
    );

    console.log("🔍 Calling listTenants...");
    const tenants = await tenantService.listTenants();
    console.log("✅ Tenants retrieved:", tenants?.length || 0);

    res.json({ tenants });
  } catch (error) {
    console.error("❌ GET /admin/custom/tenants error:", error);
    console.error("❌ Error stack:", error.stack);
    return res.status(500).json({
      error: "Failed to list tenants",
      details: error.message,
    });
  }
}

export async function POST(
  req: AuthenticatedMedusaRequest<CreateTenantBody>,
  res: MedusaResponse
) {
  console.log("🔍 POST /admin/custom/tenants - Starting request");
  console.log("🔍 Request body:", JSON.stringify(req.body, null, 2));

  try {
    const { isSuperAdmin } = getTenantContext(req);
    console.log("🔍 Tenant context - isSuperAdmin:", isSuperAdmin);

    // Only super admins can create tenants
    if (!isSuperAdmin) {
      console.log("❌ Access denied - not super admin");
      return res.status(403).json({
        error: "Only super admins can create tenants",
      });
    }

    console.log("🔍 Resolving tenant service from container...");
    const tenantService: TenantModuleService = req.scope.resolve("tenant");
    console.log("✅ Tenant service resolved:", !!tenantService);
    console.log("🔍 Service type:", tenantService.constructor.name);
    console.log(
      "🔍 Service methods:",
      Object.getOwnPropertyNames(Object.getPrototypeOf(tenantService))
    );

    // Check if createTenants method exists
    console.log(
      "🔍 createTenants method exists:",
      typeof tenantService.createTenants === "function"
    );
    console.log(
      "🔍 All service methods:",
      Object.getOwnPropertyNames(tenantService)
    );

    console.log("🔍 Calling createTenants with data:", req.body);
    const tenant = await tenantService.createTenants(req.body);
    console.log("✅ Tenant created successfully:", tenant);

    res.status(201).json({ tenant });
  } catch (error) {
    console.error("❌ POST /admin/custom/tenants error:", error);
    console.error("❌ Error name:", error.name);
    console.error("❌ Error message:", error.message);
    console.error("❌ Error stack:", error.stack);
    console.error("❌ Error details:", JSON.stringify(error, null, 2));

    return res.status(500).json({
      error: "Failed to create tenant",
      details: error.message,
      errorType: error.name,
    });
  }
}
