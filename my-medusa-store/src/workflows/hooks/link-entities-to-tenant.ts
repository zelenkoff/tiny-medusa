import {
  createProductsWorkflow,
  createOrderWorkflow,
  createCustomersWorkflow
} from "@medusajs/medusa/core-flows"
import { Modules } from "@medusajs/framework/utils"
import { StepResponse } from "@medusajs/framework/workflows-sdk"

// Define your tenant module constant
export const TENANT_MODULE = "tenant"

console.log("🔍 Loading tenant linking hooks...");

// 1. Link Products to Tenant
createProductsWorkflow.hooks.productsCreated(
  async ({ products, additional_data }, { container }) => {
    console.log("🔍 productsCreated hook called:", {
      productsCount: products?.length,
      additional_data
    });

    if (!additional_data?.tenant_id) {
      console.warn("⚠️ No tenant_id in additional_data for products");
      return new StepResponse(products)
    }

    const link = container.resolve("link")
    console.log("🔍 Creating product-tenant links...");

    for (const product of products) {
      try {
        await link.create({
          [Modules.PRODUCT]: {
            product_id: product.id
          },
          [TENANT_MODULE]: {
            tenant_id: additional_data.tenant_id
          }
        })
        console.log(`✅ Linked product ${product.id} to tenant ${additional_data.tenant_id}`);
      } catch (error) {
        // Handle duplicate link error gracefully
        if (error.message?.includes("Cannot create multiple links") ||
            error.message?.includes("already has a link")) {
          console.warn(`⚠️ Product ${product.id} already linked to a tenant, skipping...`);
        } else {
          console.error(`❌ Failed to link product ${product.id} to tenant:`, error);
          throw error;
        }
      }
    }

    return new StepResponse(products)
  },
  // Compensation function (rollback)
  async ({ products, additional_data }, { container }) => {
    console.log("🔍 productsCreated compensation called");

    if (!additional_data?.tenant_id) {
      return
    }

    const link = container.resolve("link")

    for (const product of products) {
      try {
        await link.dismiss({
          [Modules.PRODUCT]: {
            product_id: product.id
          },
          [TENANT_MODULE]: {
            tenant_id: additional_data.tenant_id
          }
        })
        console.log(`🔄 Dismissed link for product ${product.id}`);
      } catch (error) {
        console.error(`❌ Failed to dismiss product link:`, error);
      }
    }
  }
)

// 2. Link Orders to Tenant
createOrderWorkflow.hooks.orderCreated(
  async ({ order, additional_data }, { container }) => {
    console.log("🔍 orderCreated hook called:", {
      orderId: order?.id,
      additional_data
    });

    if (!additional_data?.tenant_id) {
      console.warn("⚠️ No tenant_id in additional_data for order");
      return new StepResponse(order)
    }

    const link = container.resolve("link")
    console.log("🔍 Creating order-tenant link...");

    try {
      await link.create({
        [Modules.ORDER]: {
          order_id: order.id
        },
        [TENANT_MODULE]: {
          tenant_id: additional_data.tenant_id
        }
      })
      console.log(`✅ Linked order ${order.id} to tenant ${additional_data.tenant_id}`);
    } catch (error) {
      // Handle duplicate link error gracefully
      if (error.message?.includes("Cannot create multiple links") ||
          error.message?.includes("already has a link")) {
        console.warn(`⚠️ Order ${order.id} already linked to a tenant, skipping...`);
      } else {
        console.error(`❌ Failed to link order ${order.id} to tenant:`, error);
        throw error;
      }
    }

    return new StepResponse(order)
  },
  // Compensation function
  async ({ order, additional_data }, { container }) => {
    console.log("🔍 orderCreated compensation called");

    if (!additional_data?.tenant_id) {
      return
    }

    const link = container.resolve("link")

    try {
      await link.dismiss({
        [Modules.ORDER]: {
          order_id: order.id
        },
        [TENANT_MODULE]: {
          tenant_id: additional_data.tenant_id
        }
      })
      console.log(`🔄 Dismissed link for order ${order.id}`);
    } catch (error) {
      console.error(`❌ Failed to dismiss order link:`, error);
    }
  }
)

// 3. Link Customers to Tenant
createCustomersWorkflow.hooks.customersCreated(
  async ({ customers, additional_data }, { container }) => {
    console.log("🔍 customersCreated hook called:", {
      customersCount: customers?.length,
      additional_data
    });

    if (!additional_data?.tenant_id) {
      console.warn("⚠️ No tenant_id in additional_data for customers");
      return new StepResponse(customers)
    }

    const link = container.resolve("link")
    console.log("🔍 Creating customer-tenant links...");

    for (const customer of customers) {
      try {
        await link.create({
          [Modules.CUSTOMER]: {
            customer_id: customer.id
          },
          [TENANT_MODULE]: {
            tenant_id: additional_data.tenant_id
          }
        })
        console.log(`✅ Linked customer ${customer.id} to tenant ${additional_data.tenant_id}`);
      } catch (error) {
        // Handle duplicate link error gracefully
        if (error.message?.includes("Cannot create multiple links") ||
            error.message?.includes("already has a link")) {
          console.warn(`⚠️ Customer ${customer.id} already linked to a tenant, skipping...`);
        } else {
          console.error(`❌ Failed to link customer ${customer.id} to tenant:`, error);
          throw error;
        }
      }
    }

    return new StepResponse(customers)
  },
  // Compensation function
  async ({ customers, additional_data }, { container }) => {
    console.log("🔍 customersCreated compensation called");

    if (!additional_data?.tenant_id) {
      return
    }

    const link = container.resolve("link")

    for (const customer of customers) {
      try {
        await link.dismiss({
          [Modules.CUSTOMER]: {
            customer_id: customer.id
          },
          [TENANT_MODULE]: {
            tenant_id: additional_data.tenant_id
          }
        })
        console.log(`🔄 Dismissed link for customer ${customer.id}`);
      } catch (error) {
        console.error(`❌ Failed to dismiss customer link:`, error);
      }
    }
  }
)

console.log("✅ Tenant linking hooks loaded successfully");