import { defineLink } from "@medusajs/framework/utils"
import SalesChannelModule from "@medusajs/medusa/sales-channel"
import TenantModule from "../modules/tenant"

export default defineLink(
  SalesChannelModule.linkable.salesChannel,
  TenantModule.linkable.tenant
)