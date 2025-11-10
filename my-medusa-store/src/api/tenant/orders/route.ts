import { createOrderWorkflow } from "@medusajs/medusa/core-flows"
import { AdditionalData, HttpTypes } from "@medusajs/framework/types"
import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getTenantContext } from "../../../utils/get-tenant-context"
import OrderTenantLink from "../../../links/order-tenant"

export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const { isSuperAdmin, tenantId } = getTenantContext(req)
  const query = req.scope.resolve("query")

  let data

  if (!isSuperAdmin && tenantId) {
    // For tenant admins: query the link table to get orders linked to their tenant
    const linkData = await query.graph({
      entity: OrderTenantLink.entryPoint,
      fields: ["order.*"],
      filters: {
        tenant_id: tenantId,
        // Apply any additional filters from query params to the order fields
        ...(req.validatedQuery && Object.keys(req.validatedQuery).length > 0
          ? Object.fromEntries(
              Object.entries(req.validatedQuery).map(([key, value]) => [`order.${key}`, value])
            )
          : {}),
      },
    })

    // Extract just the order data from the link results
    data = linkData.data?.map((item: any) => item.order) || []
  } else {
    // For super admins: query all orders directly
    const result = await query.graph({
      entity: "order",
      fields: req.queryConfig?.fields || ["id", "display_id", "status", "created_at"],
      filters: req.validatedQuery || {},
    })
    data = result.data
  }

  res.json({
    orders: data,
    context: {
      is_super_admin: isSuperAdmin,
      tenant_id: tenantId,
    },
  })
}

export const POST = async (
  req: AuthenticatedMedusaRequest<
    HttpTypes.AdminCreateOrder & AdditionalData
  >,
  res: MedusaResponse<HttpTypes.AdminOrderResponse>
) => {
  const { isSuperAdmin, tenantId } = getTenantContext(req)

  // For tenant admins, ensure they have a tenant ID
  if (!isSuperAdmin && !tenantId) {
    return res.status(400).json({
      error: "Tenant admins must have a valid tenant ID",
    })
  }

  const { additional_data, ...orderData } = req.body || {}

  const { result } = await createOrderWorkflow(req.scope).run({
    input: {
      ...orderData,
      additional_data: {
        ...additional_data,
        ...(tenantId && { tenant_id: tenantId }),
      },
    },
  })

  res.status(200).json({ order: result })
}