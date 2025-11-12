import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";

// This route should not require authentication
export const AUTHENTICATE = false;

type LoginRequestBody = {
  email: string;
  password: string;
};

export async function POST(
  req: MedusaRequest<LoginRequestBody>,
  res: MedusaResponse
) {
  console.log("🔍 POST /tenant-admin/login - Starting login");
  console.log("🔍 Request body:", JSON.stringify(req.body, null, 2));

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required",
      });
    }

    // Step 1: Authenticate with the tenant_admin auth provider
    const authResponse = await fetch(
      `${
        process.env.BACKEND_URL || "http://localhost:9000"
      }/auth/tenant_admin/emailpass`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      }
    );

    if (!authResponse.ok) {
      console.error(
        "❌ Authentication failed:",
        authResponse.status,
        authResponse.statusText
      );
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    const authData = await authResponse.json();
    console.log("✅ Authentication successful:", authData);

    // Step 2: Get tenant admin context
    const contextResponse = await fetch(
      `${process.env.BACKEND_URL || "http://localhost:9000"}/tenant-admin/me`,
      {
        headers: {
          Authorization: `Bearer ${authData.token}`,
        },
      }
    );

    if (!contextResponse.ok) {
      console.error("❌ Failed to get tenant context:", contextResponse.status);
      return res.status(500).json({
        error: "Failed to retrieve tenant context",
      });
    }

    const contextData = await contextResponse.json();
    console.log("✅ Tenant context retrieved:", contextData);

    // Return the token and context
    res.status(200).json({
      token: authData.token,
      tenant_id: contextData.tenant_id,
      user: {
        email: email,
        actor_type: contextData.actor_type,
      },
    });
  } catch (error) {
    console.error("❌ POST /tenant-admin/login error:", error);
    return res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
}
