import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { env } from "@/lib/env";

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    // Forward login request to Medusa backend
    const backendResponse = await fetch(
      `${env.MEDUSA_BACKEND_URL}/tenant-admin/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      }
    );

    if (!backendResponse.ok) {
      const error = await backendResponse
        .json()
        .catch(() => ({ error: "Login failed" }));
      return NextResponse.json(
        { error: error.error || "Invalid credentials" },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();

    // Set HTTP-only cookies for secure token storage
    const response = NextResponse.json({
      success: true,
      user: data.user,
    });

    // Set HTTP-only cookie with the JWT token
    response.cookies.set("ta_token", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    // Set tenant_id cookie (can be read client-side for UI purposes)
    response.cookies.set("ta_tenant_id", data.tenant_id, {
      httpOnly: false, // Allow client-side access for UI
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    console.log("🔍 Login: HTTP-only cookies set successfully");

    return response;
  } catch (error) {
    console.error("Login error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
