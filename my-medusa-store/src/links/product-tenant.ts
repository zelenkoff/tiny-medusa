import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"
import TenantModule from "../modules/tenant"

export default defineLink(
  ProductModule.linkable.product,
  TenantModule.linkable.tenant
)