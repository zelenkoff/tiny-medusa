import { defineLink } from "@medusajs/framework/utils"
import OrderModule from "@medusajs/medusa/order"
import TenantModule from "../modules/tenant"

export default defineLink(
  OrderModule.linkable.order,
  TenantModule.linkable.tenant
)