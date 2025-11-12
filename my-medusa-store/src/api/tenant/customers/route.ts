import { createCustomersWorkflow } from "@medusajs/medusa/core-flows"
import { AdditionalData, HttpTypes } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, remoteQueryObjectFromString } from "@medusajs/framework/utils"
import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getTenantContext } from "../../../utils/get-tenant-context"
import CustomerTenantLink from "../../../links/customer-tenant"

export const GET = async (
  req: AuthenticatedMedusaRequest<HttpTypes.AdminCustomerFilters>,
  res: MedusaResponse<HttpTypes.AdminCustomerListResponse>
) => {
  const { isSuperAdmin, tenantId } = getTenantContext(req)

  if (!isSuperAdmin && tenantId) {
    // For tenant admins: query the link table to get customers linked to their tenant
    const query = req.scope.resolve("query")
    const linkData = await query.graph({
      entity: CustomerTenantLink.entryPoint,
      fields: ["customer.*"],
      filters: {
        tenant_id: tenantId,
        // Apply any additional filters from query params to the customer fields
        ...(req.filterableFields && Object.keys(req.filterableFields).length > 0
          ? Object.fromEntries(
              Object.entries(req.filterableFields).map(([key, value]) => [`customer.${key}`, value])
            )
          : {}),
      },
    })

    // Extract just the customer data from the link results
    const customers = linkData.data?.map((item: any) => item.customer) || []

    res.json({
      customers,
      count: customers.length,
      offset: 0,
      limit: customers.length,
    })
  } else {
    // For super admins: use the standard remote query approach
    const remoteQuery = req.scope.resolve(ContainerRegistrationKeys.REMOTE_QUERY)

    const query = remoteQueryObjectFromString({
      entryPoint: "customers",
      variables: {
        filters: req.filterableFields,
        ...req.queryConfig?.pagination,
      },
      fields: req.queryConfig?.fields,
    })

    const { rows: customers, metadata } = await remoteQuery(query)

    res.json({
      customers,
      count: metadata.count,
      offset: metadata.skip,
      limit: metadata.take,
    })
  }
}

export const POST = async (
  req: AuthenticatedMedusaRequest<
    HttpTypes.AdminCreateCustomer & AdditionalData,
    HttpTypes.SelectParams
  >,
  res: MedusaResponse<HttpTypes.AdminCustomerResponse>
) => {
  const { isSuperAdmin, tenantId } = getTenantContext(req)

  // For tenant admins, ensure they have a tenant ID
  if (!isSuperAdmin && !tenantId) {
    return res.status(400).json({
      error: "Tenant admins must have a valid tenant ID",
    })
  }

  const { additional_data, ...rest } = req.body || {}
  const createCustomers = createCustomersWorkflow(req.scope)

  const customersData = [
    {
      ...rest,
      created_by: req.auth_context.actor_id,
    },
  ]

  const { result } = await createCustomers.run({
    input: {
      customersData,
      additional_data: {
        ...additional_data,
        ...(tenantId && { tenant_id: tenantId }),
      },
    },
  })

  // Simplified response for now - you could add a refetchCustomer helper like the official route
  res.status(200).json({ customer: result[0] })
}