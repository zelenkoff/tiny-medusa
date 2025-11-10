import TenantModule from "../modules/tenant"
import UserModule from "@medusajs/medusa/user"
import { defineLink } from "@medusajs/framework/utils"

export default defineLink(
  UserModule.linkable.user,
  TenantModule.linkable.tenant
)