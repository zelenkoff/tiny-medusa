import { Module } from "@medusajs/framework/utils"
import TenantModuleService from "./service"

export const TENANT_MODULE = "tenant"

console.log("🔍 Tenant module definition loading...");
console.log("🔍 TENANT_MODULE key:", TENANT_MODULE);
console.log("🔍 Service class:", TenantModuleService.name);

export default Module(TENANT_MODULE, {
  service: TenantModuleService,
})