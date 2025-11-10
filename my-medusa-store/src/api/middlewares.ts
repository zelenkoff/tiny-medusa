import {
  defineMiddlewares,
  authenticate,
} from "@medusajs/framework/http"

// Debug wrapper for authenticate middleware
function debugAuthenticate(actorTypes: any, authTypes: any, options?: any) {
  return (req: any, res: any, next: any) => {
    console.log("🔍 Middleware Debug - Request:", {
      path: req.path,
      method: req.method,
      expectedActorTypes: actorTypes,
      authTypes: authTypes,
      options: options,
      authHeader: req.headers.authorization ? "Present" : "Missing"
    });

    // Call the actual authenticate middleware
    const authMiddleware = authenticate(actorTypes, authTypes, options);
    authMiddleware(req, res, (error?: any) => {
      if (error) {
        console.error("❌ Authentication failed:", {
          path: req.path,
          error: error.message,
          expectedActorTypes: actorTypes,
          authContext: req.auth_context
        });
      } else {
        console.log("✅ Authentication successful:", {
          path: req.path,
          actorType: req.auth_context?.actor_type,
          actorId: req.auth_context?.actor_id,
          expectedActorTypes: actorTypes
        });
      }
      next(error);
    });
  };
}

export default defineMiddlewares({
  routes: [
    // Tenant admin registration route - allows unregistered users
    {
      matcher: "/tenant-admin",
      method: "POST",
      middlewares: [
        (req: any, res: any, next: any) => {
          console.log("🔍 Middleware Rule 1 - Tenant Admin Registration matched:", req.path);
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
          console.log("🔍 Middleware Rule 2 - Tenant Admin Me matched:", req.path);
          next();
        },
        debugAuthenticate("tenant_admin", ["session", "bearer"]),
      ],
    },
    // Routes accessible by both super admin and tenant admin
    {
      matcher: "/tenant/*",
      middlewares: [
        (req: any, res: any, next: any) => {
          console.log("🔍 Middleware Rule 3 - Tenant API matched:", req.path);
          console.log("🔍 Expected actor types: [\"user\", \"tenant_admin\"]");
          next();
        },
        debugAuthenticate(["user", "tenant_admin"], ["session", "bearer"]),
      ],
    },
    // Standard admin routes for super admins only
    {
      matcher: "/admin/*",
      middlewares: [
        (req: any, res: any, next: any) => {
          console.log("🔍 Middleware Rule 4 - General Admin matched:", req.path);
          console.log("🔍 Expected actor types: [\"user\"]");
          next();
        },
        debugAuthenticate("user", ["session", "bearer", "api-key"]),
      ],
    },
  ],
})