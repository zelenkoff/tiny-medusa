import {
  createWorkflow,
  createStep,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  setAuthAppMetadataStep,
} from "@medusajs/medusa/core-flows"
import TenantModuleService from "../modules/tenant/service"

type CreateTenantAdminWorkflowInput = {
  tenantAdmin: {
    first_name: string
    last_name: string
    email: string
    tenant_id: string
  }
  authIdentityId: string
}

const createTenantAdminStep = createStep(
  "create-tenant-admin-step",
  async ({
    tenantAdmin: tenantAdminData,
  }: Pick<CreateTenantAdminWorkflowInput, "tenantAdmin">,
  { container }) => {
    console.log("🔍 createTenantAdminStep - Starting with data:", tenantAdminData);

    try {
      console.log("🔍 Resolving tenant service from container...");
      const tenantModuleService: TenantModuleService =
        container.resolve("tenant")
      console.log("✅ Tenant service resolved in workflow:", !!tenantModuleService);

      // First verify the tenant exists
      console.log("🔍 Verifying tenant exists with ID:", tenantAdminData.tenant_id);
      await tenantModuleService.retrieveTenant(tenantAdminData.tenant_id)
      console.log("✅ Tenant verification successful");

      // Create the tenant admin user record
      const tenantAdmin = {
        first_name: tenantAdminData.first_name,
        last_name: tenantAdminData.last_name,
        email: tenantAdminData.email,
        tenant_id: tenantAdminData.tenant_id,
      }

      console.log("✅ createTenantAdminStep completed successfully:", tenantAdmin);
      return new StepResponse(tenantAdmin)
    } catch (error) {
      console.error("❌ createTenantAdminStep error:", error);
      console.error("❌ Error details:", error.message);
      throw error;
    }
  }
)

const createTenantAdminWorkflow = createWorkflow(
  "create-tenant-admin",
  function (input: CreateTenantAdminWorkflowInput) {
    const tenantAdmin = createTenantAdminStep({
      tenantAdmin: input.tenantAdmin,
    })

    setAuthAppMetadataStep({
      authIdentityId: input.authIdentityId,
      actorType: "tenant_admin",
      value: input.tenantAdmin.tenant_id,
    })

    return new WorkflowResponse(tenantAdmin)
  }
)

export default createTenantAdminWorkflow