import { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";

export default async function seedTenantData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);

  try {
    // Get the tenant service
    const tenantService = container.resolve("tenant")

    logger.info("🏢 Creating sample tenants...")

    // Create sample tenants
    const tenant1 = await tenantService.createTenant({
      name: "Acme Corp",
      status: "active",
      metadata: {
        industry: "Technology",
        plan: "premium"
      }
    })

    const tenant2 = await tenantService.createTenant({
      name: "Globex Corporation",
      status: "active",
      metadata: {
        industry: "Manufacturing",
        plan: "standard"
      }
    })

    logger.info("✅ Created tenants:")
    logger.info(`  - Acme Corp: ${tenant1.id}`)
    logger.info(`  - Globex Corporation: ${tenant2.id}`)

    // List all tenants to verify
    const allTenants = await tenantService.listTenants()
    logger.info(`\n📋 Total tenants in database: ${allTenants.length}`)

    allTenants.forEach((tenant: any) => {
      logger.info(`  - ${tenant.name} (${tenant.id}) - ${tenant.status}`)
    })

    logger.info("\n🎉 Tenant seeding completed successfully!")
    logger.info("\n📝 Next steps:")
    logger.info("  1. Start the dev server: npm run dev")
    logger.info("  2. Create tenant admin users via auth registration")
    logger.info("  3. Test authentication and data isolation")

  } catch (error) {
    logger.error("❌ Error seeding tenant data:", error)
    throw error
  }
}