import { MedusaService } from "@medusajs/framework/utils";
import Tenant from "./models/tenant";

class TenantModuleService extends MedusaService({
  Tenant,
}) {
  constructor() {
    super(...arguments);
    console.log("🔍 TenantModuleService constructor called");
    console.log("🔍 Service initialized with methods:", Object.getOwnPropertyNames(Object.getPrototypeOf(this)));
  }

  async createTenants(data: any) {
    console.log("🔍 TenantModuleService.createTenants called with:", data);
    try {
      const result = await super.createTenants(data);
      console.log("✅ TenantModuleService.createTenants success:", result);
      return result;
    } catch (error) {
      console.error("❌ TenantModuleService.createTenants error:", error);
      throw error;
    }
  }

  async listTenants(filters?: any, config?: any) {
    console.log("🔍 TenantModuleService.listTenants called with filters:", filters, "config:", config);
    try {
      const result = await super.listTenants(filters, config);
      console.log("✅ TenantModuleService.listTenants success, count:", result?.length || 0);
      return result;
    } catch (error) {
      console.error("❌ TenantModuleService.listTenants error:", error);
      throw error;
    }
  }

  async retrieveTenant(id: string) {
    console.log("🔍 TenantModuleService.retrieveTenant called with id:", id);
    try {
      const result = await super.retrieveTenant(id);
      console.log("✅ TenantModuleService.retrieveTenant success:", !!result);
      return result;
    } catch (error) {
      console.error("❌ TenantModuleService.retrieveTenant error:", error);
      throw error;
    }
  }
}

export default TenantModuleService;
