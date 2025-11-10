import { defineLink } from "@medusajs/framework/utils"
import CustomerModule from "@medusajs/medusa/customer"
import TenantModule from "../modules/tenant"

export default defineLink(
  CustomerModule.linkable.customer,
  TenantModule.linkable.tenant
)