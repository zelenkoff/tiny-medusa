import { model } from "@medusajs/framework/utils"

const Tenant = model.define("tenant", {
  id: model.id().primaryKey(),
  name: model.text(),
  status: model.text().default("active"),
  metadata: model.json().nullable(),
})

export default Tenant