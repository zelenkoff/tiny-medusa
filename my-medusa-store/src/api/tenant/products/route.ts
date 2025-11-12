import { createProductsWorkflow } from "@medusajs/medusa/core-flows";
import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
  refetchEntity,
} from "@medusajs/framework/http";
import { AdditionalData, HttpTypes } from "@medusajs/framework/types";
import { getTenantContext } from "../../../utils/get-tenant-context";
import ProductTenantLink from "../../../links/product-tenant";

export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const { isSuperAdmin, tenantId } = getTenantContext(req);
  const query = req.scope.resolve("query");

  console.log("isSuperAdmin", isSuperAdmin);
  console.log("tenantId", tenantId);

  let data;

  if (!isSuperAdmin && tenantId) {
    // For tenant admins: query the link table to get products linked to their tenant
    const linkData = await query.graph({
      entity: ProductTenantLink.entryPoint,
      fields: ["product.*"],
      filters: {
        tenant_id: tenantId,
        // Apply any additional filters from query params to the product fields
        ...(req.validatedQuery && Object.keys(req.validatedQuery).length > 0
          ? Object.fromEntries(
              Object.entries(req.validatedQuery).map(([key, value]) => [
                `product.${key}`,
                value,
              ])
            )
          : {}),
      },
    });

    // Extract just the product data from the link results
    data = linkData.data?.map((item: any) => item.product) || [];
  } else {
    // For super admins: query all products directly
    const result = await query.graph({
      entity: "product",
      fields: req.queryConfig?.fields || [
        "id",
        "title",
        "status",
        "created_at",
      ],
      filters: req.validatedQuery || {},
    });
    data = result.data;
  }

  res.json({
    products: data,
    context: {
      is_super_admin: isSuperAdmin,
      tenant_id: tenantId,
    },
  });
};

export const POST = async (
  req: AuthenticatedMedusaRequest<
    HttpTypes.AdminCreateProduct & AdditionalData
  >,
  res: MedusaResponse<HttpTypes.AdminProductResponse>
) => {
  const { isSuperAdmin, tenantId } = getTenantContext(req);

  // For tenant admins, ensure they have a tenant ID
  if (!isSuperAdmin && !tenantId) {
    return res.status(400).json({
      error: "Tenant admins must have a valid tenant ID",
    });
  }

  const { additional_data, ...products } = req.body || {};

  const { result } = await createProductsWorkflow(req.scope).run({
    input: {
      products: [products],
      additional_data: {
        ...additional_data,
        ...(tenantId && { tenant_id: tenantId }),
      },
    },
  });

  const product = await refetchEntity({
    entity: "product",
    idOrFilter: result[0].id,
    scope: req.scope,
    fields: req.queryConfig?.fields || ["id", "title", "status", "created_at"],
  });

  res.status(200).json({ product });
};
