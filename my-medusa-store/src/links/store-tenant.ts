import TenantModule from "../modules/tenant"
import StoreModule from "@medusajs/medusa/store"
import { defineLink } from "@medusajs/framework/utils"

export default defineLink(
  StoreModule.linkable.store,
  TenantModule.linkable.tenant
)