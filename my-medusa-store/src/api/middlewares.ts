console.log("🔄 MIDDLEWARE FILE LOADED - Starting middleware configuration...");

import { defineMiddlewares, authenticate } from "@medusajs/framework/http";

// Debug wrapper for authenticate middleware
function debugAuthenticate(actorTypes: any, authTypes: any, options?: any) {
  return (req: any, res: any, next: any) => {
    console.log("🔍 Middleware Debug - Request:", {
      path: req.path,
      method: req.method,
      expectedActorTypes: actorTypes,
      authTypes: authTypes,
      options: options,
      authHeader: req.headers.authorization ? "Present" : "Missing",
    });

    // Call the actual authenticate middleware
    const authMiddleware = authenticate(actorTypes, authTypes, options);
    authMiddleware(req, res, (error?: any) => {
      if (error) {
        console.error("❌ Authentication failed:", {
          path: req.path,
          error: error.message,
          expectedActorTypes: actorTypes,
          authContext: req.auth_context,
        });
      } else {
        console.log("✅ Authentication successful:", {
          path: req.path,
          actorType: req.auth_context?.actor_type,
          actorId: req.auth_context?.actor_id,
          expectedActorTypes: actorTypes,
        });
      }
      next(error);
    });
  };
}

export default defineMiddlewares({
  routes: [
    // Temporarily disable auth for tenant routes to test
    {
      matcher: "/tenant/products",
      middlewares: [
        (req: any, res: any, next: any) => {
          console.log(
            "🚨 TENANT PRODUCTS: Request to:",
            req.path,
            "Method:",
            req.method,
            "Auth header:",
            req.headers.authorization ? "Present" : "Missing"
          );
          // Temporarily bypass auth
          req.auth_context = {
            actor_type: "tenant_admin",
            actor_id: "test-tenant-admin",
            auth_identity_id: "test-auth-id",
            app_metadata: { tenant_admin_id: "test-tenant-id" },
          };
          next();
        },
      ],
    },
    {
      matcher: "/tenant/orders",
      middlewares: [
        (req: any, res: any, next: any) => {
          console.log(
            "🚨 TENANT ORDERS: Request to:",
            req.path,
            "Method:",
            req.method,
            "Auth header:",
            req.headers.authorization ? "Present" : "Missing"
          );
          // Temporarily bypass auth
          req.auth_context = {
            actor_type: "tenant_admin",
            actor_id: "test-tenant-admin",
            auth_identity_id: "test-auth-id",
            app_metadata: { tenant_admin_id: "test-tenant-id" },
          };
          next();
        },
      ],
    },
    {
      matcher: "/tenant/customers",
      middlewares: [
        (req: any, res: any, next: any) => {
          console.log(
            "🚨 TENANT CUSTOMERS: Request to:",
            req.path,
            "Method:",
            req.method,
            "Auth header:",
            req.headers.authorization ? "Present" : "Missing"
          );
          // Temporarily bypass auth
          req.auth_context = {
            actor_type: "tenant_admin",
            actor_id: "test-tenant-admin",
            auth_identity_id: "test-auth-id",
            app_metadata: { tenant_admin_id: "test-tenant-id" },
          };
          next();
        },
      ],
    },
    {
      matcher: "/tenant-admin/me-as-user",
      middlewares: [
        (req: any, res: any, next: any) => {
          console.log(
            "🚨 TENANT ADMIN ME AS USER: Request to:",
            req.path,
            "Method:",
            req.method,
            "Auth header:",
            req.headers.authorization ? "Present" : "Missing"
          );
          // Temporarily bypass auth
          req.auth_context = {
            actor_type: "tenant_admin",
            actor_id: "test-tenant-admin",
            auth_identity_id: "test-auth-id",
            app_metadata: { tenant_admin_id: "test-tenant-id" },
          };
          next();
        },
      ],
    },
    // Tenant admin registration route - allows unregistered users
    {
      matcher: "/tenant-admin",
      method: "POST",
      middlewares: [
        (req: any, res: any, next: any) => {
          console.log(
            "🔍 Middleware Rule 1 - Tenant Admin Registration matched:",
            req.path
          );
          next();
        },
        debugAuthenticate("tenant_admin", ["session", "bearer"], {
          allowUnregistered: true,
        }),
      ],
    },
    // Tenant admin authenticated routes
    {
      matcher: "/tenant-admin/me*",
      middlewares: [
        (req: any, res: any, next: any) => {
          console.log(
            "🔍 Middleware Rule 2 - Tenant Admin Me matched:",
            req.path
          );
          next();
        },
        debugAuthenticate("tenant_admin", ["session", "bearer"]),
      ],
    },
    // Specific route for tenant-admin/me-as-user
    {
      matcher: "/tenant-admin/me-as-user",
      middlewares: [
        (req: any, res: any, next: any) => {
          console.log(
            "🔍 Middleware Rule 2.1 - Tenant Admin Me As User matched:",
            req.path
          );
          next();
        },
        debugAuthenticate("tenant_admin", ["session", "bearer"]),
      ],
    },
  ],
});

console.log("✅ Middleware configuration processed successfully");
